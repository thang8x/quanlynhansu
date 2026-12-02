using System.Data;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.BangTongHopNgay;
using HrmsApi.Dto.BangTongHopNgay;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BangTongHopNgay;
using HrmsApi.Services.BangTongHopNgay;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

int passed = 0;
void Check(bool ok, string label)
{
    if (!ok) throw new Exception(label);
    passed++;
    Console.WriteLine("PASS " + label);
}
var user = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "tester")], "test"));
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = user } };
var repo = DispatchProxy.Create<IBangTongHopNgayData, Stub>();
int calls = 0;
object?[]? captured = null;
bool fail = false;
var rows = new List<BangTongHopNgayDto>();
((Stub)(object)repo).Handler = (_, args) =>
{
    calls++; captured = args;
    if (fail) throw new InvalidOperationException("PRIVATE_SQL_DETAIL");
    return Task.FromResult(rows);
};
var service = new BangTongHopNgayServices(repo, context, NullLogger<BangTongHopNgayServices>.Instance, new FixedTime());
Check((await service.GetListAsync()).IsResults && captured![0] is 1 && captured[1] is 2027 && captured[2] == null,
    "omitted month/year use Vietnam date across year boundary");
await service.GetListAsync(12, 2025, " a1 ");
Check(captured![0] is 12 && captured[1] is 2025 && (string?)captured[2] == "A1", "historical period and normalized department");
await service.GetListAsync(thang: 6);
Check(captured![0] is 6 && captured[1] is 2027, "missing year defaults independently");
await service.GetListAsync(nam: 2024, maBoPhan: "  ");
Check(captured![0] is 1 && captured[1] is 2024 && captured[2] == null, "missing month defaults and blank department means all");
await service.GetListAsync(9, 2026, "01", " nv0001 ");
Check((string?)captured![3] == "NV0001", "normalize and forward employee filter");
var before = calls;
Check(!(await service.GetListAsync(9, 2026, maNhanVien: "1234567")).IsResults && calls == before,
    "reject oversized employee before SQL");
foreach (var (month, year) in new[] { (0, 2026), (13, 2026), (1, 0), (1, 10000) })
    Check((await service.GetListAsync(month, year)).Message == ErrorMessagesCode.Common.InvalidInput && calls == before,
        $"reject invalid period {month}/{year} before SQL");
Check(!(await service.GetListAsync(1, 2026, "ABC")).IsResults && calls == before, "reject oversized department before SQL");
context.HttpContext.User = new();
Check((await service.GetListAsync()).Message == ErrorMessagesCode.Common.InvalidCurrentUser && calls == before,
    "service rejects anonymous access before SQL");
context.HttpContext.User = user;
Check((await service.GetListAsync()).Data is { Count: 0 }, "empty period returns successful empty list");
fail = true;
Check((await service.GetListAsync()).Message == ErrorMessagesCode.Common.InternalError, "database errors hide private details");
fail = false;

var db = DispatchProxy.Create<IDbHelper, Stub>();
((Stub)(object)db).Handler = (method, args) =>
{
    var sql = (string)args[0]!;
    var parameters = (SqlParameter[])args[2]!;
    Check(method == "ExecuteQueryAsync" && sql.Contains("[dbo].[VwBangTongHopNgay]")
        && !sql.Contains("TOP", StringComparison.OrdinalIgnoreCase), "query supplied view without truncating employees");
    Check(sql.Contains("[Thang] = @Thang") && sql.Contains("[Nam] = @Nam")
        && sql.Contains("@MaBoPhan IS NULL OR [MaBoPhan] = @MaBoPhan"), "apply period and optional department in SQL");
    Check((int)parameters.Single(p => p.ParameterName == "@Thang").Value == 12
        && (int)parameters.Single(p => p.ParameterName == "@Nam").Value == 2025, "bind historical period");
    var department = parameters.Single(p => p.ParameterName == "@MaBoPhan");
    Check(department.SqlDbType == SqlDbType.Char && department.Size == 2 && department.Value == DBNull.Value,
        "bind typed nullable department");
        Check(sql.Contains("@MaNhanVien IS NULL OR [MaNhanVien] = @MaNhanVien")
        && parameters.Single(p => p.ParameterName == "@MaNhanVien").Size == 6
        && parameters.Single(p => p.ParameterName == "@MaNhanVien").Value == DBNull.Value,
        "bind optional employee without truncation");
    Check(sql.Contains("CONVERT(varchar(33), [GioVao], 126)") && sql.Contains("CONVERT(varchar(33), [GioRa], 126)"),
        "format clock values without dropping overnight dates");
    return Task.FromResult(new List<BangTongHopNgayDto>());
};
await new BangTongHopNgayData(db).GetListAsync(12, 2025, null, null);

var table = new DataTable();
foreach (var prop in typeof(BangTongHopNgayDto).GetProperties())
{
    var type = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
    if (prop.Name == "SoPhutLamViec" || prop.Name == "LaNgayLe") type = typeof(int);
    table.Columns.Add(prop.Name, type);
}
var row = table.NewRow();
row["MaNhanVien"] = "000001"; row["Ho"] = "Nguyễn"; row["Ten"] = "An";
row["Thang"] = 12; row["Nam"] = 2025;
row["TuNgay"] = new DateTime(2025, 11, 21); row["DenNgay"] = new DateTime(2025, 12, 20);
row["NgayChamCong"] = new DateTime(2025, 12, 5);
row["GioVao"] = "2025-12-05T22:00:00"; row["GioRa"] = "2025-12-06T06:15:00";
row["SoPhutLamViec"] = 495; row["SoGioLamViec"] = 8.25m; row["LaNgayLe"] = 0;
row["MaCa"] = "LT3"; row["HienThiCa"] = "Đêm"; row["DanhGiaNgayCong"] = "Đủ công";
table.Rows.Add(row);
var missing = table.NewRow();
missing["MaNhanVien"] = "000001"; missing["Thang"] = 12; missing["Nam"] = 2025;
missing["NgayChamCong"] = new DateTime(2025, 12, 5); missing["MaCa"] = "LT4";
table.Rows.Add(missing);
using (var reader = table.CreateDataReader()) rows = await reader.MapToListAsync<BangTongHopNgayDto>();
var mapped = rows[0];
Check(table.Columns.Count == 30 && mapped.Ho == "Nguyễn" && mapped.HienThiCa == "Đêm", "map all 30 columns and Unicode labels");
Check(mapped.SoPhutLamViec == 495m && mapped.SoGioLamViec == 8.25m && mapped.LaNgayLe == false,
    "map SQL integer minutes/holiday and preserve fractional hours");
Check(mapped.GioRa == "2025-12-06T06:15:00" && mapped.GioVao == "2025-12-05T22:00:00", "preserve overnight date/time");
Check(rows.Count == 2 && rows[1].MaCa == "LT4", "retain multiple shift rows for same employee/day");
Check(rows[1].GioVao == null && rows[1].GioRa == null && rows[1].SoGioLamViec == null
    && rows[1].LaNgayLe == null && rows[1].NgayChot == null, "preserve missing logs and SQL NULL values");

var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization();
services.AddSingleton<IBangTongHopNgayServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<BangTongHopNgayQueries>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
var filterDefinition = schema.Split("bangTongHopNgay(")[1].Split(")")[0];
Check(schema.Contains("bangTongHopNgay(") && filterDefinition.Contains("thang: Int") && !filterDefinition.Contains("Int!")
    && schema.Contains("nam: Int") && schema.Contains("maBoPhan: String"), "GraphQL exposes optional filters");
foreach (var document in new[]
{
    "{ bangTongHopNgay { isResults message data { thang nam tuNgay denNgay ngayChot trangThai maNhanVien ho tenDem ten maBoPhan tenBoPhan maCa kyHieuCa ngayChamCong gioVao gioRa soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe hienThiCa danhGiaNgayCong trangThaiCong } } }",
    "query($thang: Int, $nam: Int, $maBoPhan: String, $maNhanVien: String) { bangTongHopNgay(thang: $thang, nam: $nam, maBoPhan: $maBoPhan, maNhanVien: $maNhanVien) { isResults data { maNhanVien ngayChamCong gioVao gioRa soGioLamViec } } }"
})
{
    var request = OperationRequestBuilder.New().SetDocument(document).SetUser(user)
        .SetVariableValues(new Dictionary<string, object?> { ["thang"] = 12, ["nam"] = 2025, ["maBoPhan"] = "01", ["maNhanVien"] = "000001" }).Build();
    var result = (await executor.ExecuteAsync(request)).ExpectOperationResult();
    Check(result.Errors is null or { Count: 0 } && result.Data != null, "authenticated GraphQL query executes");
}
Check(captured![0] is 12 && captured[1] is 2025 && (string?)captured[2] == "01", "GraphQL forwards historical variables");
Check((string?)captured![3] == "000001", "GraphQL forwards employee variable");
before = calls;
var anonymous = (await executor.ExecuteAsync("{ bangTongHopNgay { isResults } }")).ExpectOperationResult();
Check(anonymous.Errors is { Count: > 0 } && calls == before, "GraphQL blocks anonymous access");
Console.WriteLine($"ALL {passed} BANG TONG HOP NGAY CHECKS PASSED");

public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class FixedTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 12, 31, 18, 0, 0, TimeSpan.Zero);
}


