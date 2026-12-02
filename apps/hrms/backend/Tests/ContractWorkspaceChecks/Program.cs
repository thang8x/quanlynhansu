using System.Data;
using System.Reflection;
using HotChocolate.Execution;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.HopDongLaoDong;
using HrmsApi.Repositories.NhanVien;
using HrmsApi.Services.HopDongLaoDong;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

static void Check(bool ok, string name) { if (!ok) throw new Exception(name); Console.WriteLine("PASS " + name); }
var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> { ["HopDong:MaxPageSize"] = "100" }).Build();
var repository = DispatchProxy.Create<IHopDongLaoDongData, Stub>();
var calls = new List<string>();
((Stub)(object)repository).Handler = (method, values) => {
    calls.Add(method.Name);
    return method.Name switch {
        "GetEmployeeListAsync" => Task.FromResult(new NhanVienHopDongPage { PageIndex = 2, PageSize = 10, TotalRecords = 21 }),
        "GetListAsync" => Task.FromResult(new HopDongPage { PageIndex = 1, PageSize = 10 }),
        "GetEmployeeContractsAsync" => Task.FromResult(new HopDongPage { PageIndex = (int)values[1]!, PageSize = (int)values[2]! }),
        "GetStatisticsAsync" => Task.FromResult(new HopDongStatistics { TongNhanVien = 2, TongHopDong = 5 }),
        _ => throw new Exception(method.Name)
    };
};
var service = new HopDongLaoDongServices(repository, DispatchProxy.Create<INhanVienData, Stub>(), new FakeUow(), new HttpContextAccessor(), config, NullLogger<HopDongLaoDongServices>.Instance);
var input = new DanhSachHopDongInput { PageIndex = 2, PageSize = 10, Keyword = " An ", TrangThaiHopDong = " active ", MaLoaiHopDong = " ", SortField = "soLuongHopDong", SortDirection = "desc" };
var result = await service.GetEmployeeListAsync(input);
Check(result.TotalRecords == 21 && result.TotalPages == 3 && input.Keyword == "An" && input.TrangThaiHopDong == "ACTIVE" && input.MaLoaiHopDong == null && input.SortDirection == "DESC", "normalize filters and page employee counts");
Check(calls.SequenceEqual(new[] { "GetEmployeeListAsync" }), "employee page never loads whole contract list or history");
foreach (var bad in new[] {
    new DanhSachHopDongInput { PageIndex = 0 }, new DanhSachHopDongInput { PageSize = 101 },
    new DanhSachHopDongInput { SortField = "id; DROP TABLE x" },
    new DanhSachHopDongInput { NgayBatDauTu = new(2026,2,2), NgayBatDauDen = new(2026,2,1) },
    new DanhSachHopDongInput { NgayKetThucTu = new(2026,2,2), NgayKetThucDen = new(2026,2,1) }
}) {
    var rejected = false; try { await service.GetEmployeeListAsync(bad); } catch { rejected = true; }
    Check(rejected, "invalid page/filter/sort rejected before read");
}
var history = await service.GetEmployeeContractsAsync("000001", 2, 10);
Check(history.PageIndex == 2 && calls.Last() == "GetEmployeeContractsAsync", "history loads one selected employee page");
var rejectedCode = false; try { await service.GetEmployeeContractsAsync(" ", 1, 10); } catch { rejectedCode = true; }
Check(rejectedCode, "empty employee history source rejected");
var stats = await service.GetStatisticsAsync();
Check(stats.TongNhanVien == 2 && stats.TongHopDong == 5, "statistics are returned by backend");
Check(new NhanVienHopDongDto { SoHopDongHieuLuc = 2 }.CoNhieuHopDongHieuLuc && !new NhanVienHopDongDto { SoHopDongHieuLuc = 1 }.CoNhieuHopDongHieuLuc, "overlap warning only for multiple effective contracts");
var db = DispatchProxy.Create<IDbHelper, Stub>();
async Task<NhanVienHopDongPage> MapPage(object?[] values) {
    var sql = (string)values[0]!; var parameters = (SqlParameter[])values[3]!;
    Check(sql.Contains("OFFSET @Offset ROWS") && sql.Contains("FETCH NEXT @PageSize ROWS"), "SQL performs bounded pagination");
    Check(parameters.Single(p => p.ParameterName == "@Offset").Value.Equals(10L), "page offset is sent as bigint");
    Check(sql.Contains("SELECT COUNT(*) AS TotalRecords") && sql.Contains("GROUP BY H.MaNhanVien"), "SQL counts employees after grouping");
    var count = new DataTable(); count.Columns.Add("TotalRecords", typeof(int)); count.Rows.Add(21);
    var rows = new DataTable(); rows.Columns.Add("MaNhanVien", typeof(string)); rows.Columns.Add("SoLuongHopDong", typeof(int)); rows.Rows.Add("000001", 5);
    using var reader = new DataTableReader([count, rows]);
    return await ((Func<System.Data.Common.DbDataReader, Task<NhanVienHopDongPage>>)values[1]!)(reader);
}
((Stub)(object)db).Handler = (method, values) => MapPage(values);
var realRepository = new HopDongLaoDongData(db);
var mapped = await realRepository.GetEmployeeListAsync(new() { PageIndex = 2, PageSize = 10 });
Check(mapped.TotalRecords == 21 && mapped.Items.Single().SoLuongHopDong == 5, "repository maps count and employee page from one result batch");
var services = new ServiceCollection(); services.AddLogging(); services.AddAuthorization(); services.AddSingleton<IHopDongLaoDongServices>(service);
services.AddGraphQLServer().AddQueryType<HrmsApi.Controllers.RootQueries>().AddMutationType<HrmsApi.Controllers.RootMutations>()
    .AddTypeExtension<HrmsApi.Controllers.HopDongLaoDong.HopDongLaoDongQueries>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
Check(schema.Contains("danhSachNhanVienHopDong(") && schema.Contains("hopDongTheoNhanVien(") && schema.Contains("thongKeHopDong:"), "all read APIs present in GraphQL schema");
if (args.Length > 0 && !args[0].StartsWith("--")) await File.WriteAllTextAsync(args[0], schema);
if (args.Contains("--sql")) await SqlChecks.Run(Check);
if (args.Contains("--live")) await LiveChecks.Run(Check);
Console.WriteLine("Contract workspace checks passed.");
public class Stub : DispatchProxy {
    public Func<MethodInfo, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!, args!);
}
public class FakeUow : IUnitOfWorks {
    public SqlConnection? Connection => null; public SqlTransaction? Transaction => null;
    public Task BeginTransactionAsync() => Task.CompletedTask; public Task CommitAsync() => Task.CompletedTask; public Task RollbackAsync() => Task.CompletedTask;
}
