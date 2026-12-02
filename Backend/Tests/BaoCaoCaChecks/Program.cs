using System.Data;
using System.Data.Common;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.XepCa;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

int passed = 0;
void Check(bool ok, string label)
{
    if (!ok) throw new Exception(label);
    passed++;
    Console.WriteLine("PASS " + label);
}
foreach (var (year, month, days) in new[] { (2026, 2, 28), (2028, 2, 29), (2100, 2, 28), (2000, 2, 29), (2026, 4, 30), (2026, 10, 31), (2026, 12, 31) })
{
    var report = BaoCaoCaLamViecThangDto.TaoKhungThang(year, month);
    Check(report.SoNgayTrongThang == days && report.CotNgay.Count == days
        && report.CotNgay.Select(x => x.NgayTrongThang).SequenceEqual(Enumerable.Range(1, days))
        && report.CotNgay.All(x => x.Ngay.Year == year && x.Ngay.Month == month),
        $"{year}/{month}: {days} ordered day columns");
}
foreach (var (year, month) in new[] { (0, 1), (10000, 1), (2026, 0), (2026, 13) })
{
    try { BaoCaoCaLamViecThangDto.TaoKhungThang(year, month); throw new Exception("Invalid period accepted"); }
    catch (ArgumentOutOfRangeException) { Check(true, $"calendar rejects {year}/{month}"); }
}
DataTable StoreTable(int year, int month)
{
    var table = new DataTable();
    table.Columns.Add("TT", typeof(long));
    foreach (var name in new[] { "MaNhanVien", "HoTen", "MaBoPhan", "TenBoPhan", "MaChucVu", "TenChucVu" }) table.Columns.Add(name, typeof(string));
    // Deliberately reverse SQL column order to exercise dynamic name mapping.
    for (int day = DateTime.DaysInMonth(year, month); day >= 1; day--) table.Columns.Add(day.ToString("D2"), typeof(string));
    foreach (var name in new[] { "SoNgayCongThucTe", "SoNgayCongTieuChuan", "SoNgayPhep", "SoNgayCongHuongLuong" }) table.Columns.Add(name, typeof(decimal));
    return table;
}
var table = StoreTable(2028, 2);
var first = table.NewRow();
first["TT"] = 1L;
first["MaNhanVien"] = "000001 ";
first["HoTen"] = " Nguyễn Văn An ";
first["MaBoPhan"] = "01";
first["TenBoPhan"] = "Nhân sự";
first["MaChucVu"] = "0001";
first["TenChucVu"] = "Nhân viên";
first["01"] = " AL "; first["29"] = "DO000";
first["SoNgayCongThucTe"] = 17.5m; first["SoNgayCongTieuChuan"] = 22m;
first["SoNgayPhep"] = 1.5m; first["SoNgayCongHuongLuong"] = 19m;
table.Rows.Add(first);
var second = table.NewRow();
second["TT"] = 2L; second["MaNhanVien"] = "000001"; second["MaBoPhan"] = "02";
foreach (var name in new[] { "SoNgayCongThucTe", "SoNgayCongTieuChuan", "SoNgayPhep", "SoNgayCongHuongLuong" }) second[name] = 0;
table.Rows.Add(second);
BaoCaoCaLamViecThangDto mapped;
using (var reader = table.CreateDataReader()) mapped = await BaoCaoCaLamViecThangMapper.MapAsync(reader, 2028, 2);
Check(mapped.NhanVien.Count == 2 && mapped.NhanVien[0].MaNhanVien == "000001" && mapped.NhanVien[0].HoVaTen == "Nguyễn Văn An", "map metadata, Unicode names and fixed char padding");
var row = mapped.NhanVien[0];
Check(row.CacNgay.Count == 29 && row.CacNgay[0].GiaTri == "AL" && row.CacNgay[28].GiaTri == "DO000" && row.CacNgay[1].GiaTri == null, "map unordered day columns and retain empty days");
Check(row.SoNgayCongThucTe == 17.5m && row.SoNgayCongTieuChuan == 22m && row.SoNgayPhep == 1.5m && row.SoNgayCongHuongLuong == 19m, "map all four new store totals without rounding fractional days");
Check(mapped.NhanVien[1].MaNhanVien == "000001" && mapped.NhanVien[1].MaBoPhan == "02", "preserve multiple department rows from store");
Check(mapped.NhanVien[1].HoVaTen == null && mapped.NhanVien[1].CacNgay.All(x => x.GiaTri == null), "nullable SQL labels and day cells preserved");
var nullTotals = StoreTable(2026, 2);
var nullRow = nullTotals.NewRow(); nullRow["TT"] = 1L; nullTotals.Rows.Add(nullRow);
using (var reader = nullTotals.CreateDataReader())
{
    var totals = (await BaoCaoCaLamViecThangMapper.MapAsync(reader, 2026, 2)).NhanVien.Single();
    Check(totals.SoNgayCongThucTe == null && totals.SoNgayCongTieuChuan == null
        && totals.SoNgayPhep == null && totals.SoNgayCongHuongLuong == null, "preserve SQL null totals");
}
using (var reader = StoreTable(2026, 2).CreateDataReader())
{
    var empty = await BaoCaoCaLamViecThangMapper.MapAsync(reader, 2026, 2);
    Check(empty.CotNgay.Count == 28 && empty.NhanVien.Count == 0, "empty result still returns month header");
}
var badSchema = StoreTable(2026, 2); badSchema.Columns.Remove("28");
try
{
    using var reader = badSchema.CreateDataReader();
    await BaoCaoCaLamViecThangMapper.MapAsync(reader, 2026, 2);
    throw new Exception("Missing day column accepted");
}
catch (KeyNotFoundException) { Check(true, "reject mismatched store schema instead of silently dropping days"); }

var repo = DispatchProxy.Create<IXepCaData, Stub>();
var uow = DispatchProxy.Create<IUnitOfWorks, Stub>();
int calls = 0;
object?[]? arguments = null;
bool fail = false;
((Stub)(object)repo).Handler = (method, args) =>
{
    Check(method == "GetBaoCaoCaLamViecThangAsync", "service uses monthly report repository");
    calls++;
    arguments = args;
    if (fail) throw new InvalidOperationException("PRIVATE_DATABASE_DETAILS");
    return Task.FromResult(mapped);
};
((Stub)(object)uow).Handler = (_, _) => throw new Exception("Report must not start a transaction");
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
ClaimsPrincipal User() => new(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "tester")], "test"));
context.HttpContext.User = User();
var service = new XepCaServices(repo, NullLogger<XepCaServices>.Instance, uow, context, new ConfigurationBuilder().Build());
foreach (var (year, month) in new[] { (1999, 1), (2101, 1), (2026, 0), (2026, 13) })
    Check((await service.GetBaoCaoCaLamViecThangAsync(year, month, null, null)).Message == ErrorMessagesCode.XepCa.InvalidMonth && calls == 0, $"service rejects period {year}/{month} before database");
Check(!(await service.GetBaoCaoCaLamViecThangAsync(2026, 10, "TOOLONG", null)).IsResults && calls == 0, "reject oversized department filter");
Check(!(await service.GetBaoCaoCaLamViecThangAsync(2026, 10, null, "0000001")).IsResults && calls == 0, "reject oversized employee filter");
context.HttpContext.User = new();
Check((await service.GetBaoCaoCaLamViecThangAsync(2026, 10, null, null)).Message == ErrorMessagesCode.XepCa.Forbidden && calls == 0, "report requires authenticated user");
context.HttpContext.User = User();
Check((await service.GetBaoCaoCaLamViecThangAsync(2028, 2, " 01 ", " 000001 ")).Data == mapped
    && arguments![0] is 2028 && arguments[1] is 2 && (string)arguments[2]! == "01" && (string)arguments[3]! == "000001",
    "forward year month and normalized filters");
await service.GetBaoCaoCaLamViecThangAsync(2026, 10, " ", null);
Check(arguments![2] == null && arguments[3] == null, "blank filters become SQL null");
fail = true;
var error = await service.GetBaoCaoCaLamViecThangAsync(2026, 10, null, null);
Check(!error.IsResults && error.Message == ErrorMessagesCode.XepCa.InternalError && !error.Message.Contains("PRIVATE"), "database failures return stable public code");

var db = DispatchProxy.Create<IDbHelper, Stub>();
((Stub)(object)db).Handler = (method, args) =>
{
    Check(method == "ExecuteReaderAsync", "repository reads dynamic columns via common DbHelper");
    var sql = (string)args[0]!;
    Check(sql.Contains("EXEC dbo.sp_BaoCaoCaLamViec_Thang"), "call supplied procedure");
    var parameters = (SqlParameter[])args[3]!;
    Check(parameters.Single(p => p.ParameterName == "@Nam").SqlDbType == SqlDbType.Int
        && (int)parameters.Single(p => p.ParameterName == "@Nam").Value == 2028
        && (int)parameters.Single(p => p.ParameterName == "@Thang").Value == 2, "bind named integer period parameters");
    Check(parameters.Single(p => p.ParameterName == "@MaBoPhan").Size == 2
        && parameters.Single(p => p.ParameterName == "@MaNhanVien").Size == 6
        && parameters.Single(p => p.ParameterName == "@MaNhanVien").Value == DBNull.Value, "bind fixed char filters and SQL null");
    return Apply((Func<DbDataReader, Task<BaoCaoCaLamViecThangDto>>)args[1]!);
};
async Task<BaoCaoCaLamViecThangDto> Apply(Func<DbDataReader, Task<BaoCaoCaLamViecThangDto>> mapper)
{
    using var reader = table.CreateDataReader();
    return await mapper(reader);
}
var actual = await new XepCaData(db, new AdoNetExecute(db, new ConfigurationBuilder().Build())).GetBaoCaoCaLamViecThangAsync(2028, 2, "01", null);
Check(actual.NhanVien[0].SoNgayPhep == 1.5m && actual.CotNgay.Count == 29, "repository callback maps complete report");
var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization();
services.AddSingleton<IXepCaServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<XepCaQueries>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
Check(schema.Contains("baoCaoCaLamViecThang(") && schema.Contains("nam: Int!") && schema.Contains("thang: Int!"), "GraphQL exposes required year and month");
Check(schema.Contains("cotNgay:") && schema.Contains("cacNgay:") && schema.Contains("soNgayCongThucTe:") && schema.Contains("soNgayCongTieuChuan:")
    && schema.Contains("soNgayPhep:") && schema.Contains("soNgayCongHuongLuong:"), "GraphQL exposes dynamic days and totals");
Check(typeof(XepCaData).Assembly.GetManifestResourceNames().Contains("HrmsApi.Sql.XepCa.XepCa_BaoCaoCaLamViecThang.sql"), "report SQL embedded in API assembly");
Console.WriteLine($"ALL {passed} REPORT CHECKS PASSED; SQL Server integration not run.");
public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}

