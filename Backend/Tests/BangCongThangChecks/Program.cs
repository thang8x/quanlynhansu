using System.Data;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.BangCongThang;
using HrmsApi.Dto.BangCongThang;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BangCongThang;
using HrmsApi.Services.BangCongThang;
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
var repo = DispatchProxy.Create<IBangCongThangData, Stub>();
int calls = 0;
object?[]? captured = null;
bool fail = false;
var rows = new List<BangCongThangDto>();
((Stub)(object)repo).Handler = (_, args) =>
{
    calls++; captured = args;
    if (fail) throw new InvalidOperationException("PRIVATE_SQL_DETAIL");
    return Task.FromResult(rows);
};
var service = new BangCongThangServices(repo, context, NullLogger<BangCongThangServices>.Instance, new FixedTime());
Check((await service.GetListAsync()).IsResults && captured![0] is 1 && captured[1] is 2027 && captured[2] == null,
    "omitted month/year use Vietnam date across year boundary");
await service.GetListAsync(12, 2025, " a1 ");
Check(captured![0] is 12 && captured[1] is 2025 && (string?)captured[2] == "A1", "historical period and normalized department");
await service.GetListAsync(thang: 6);
Check(captured![0] is 6 && captured[1] is 2027, "missing year defaults independently");
await service.GetListAsync(nam: 2024, maBoPhan: "  ");
Check(captured![0] is 1 && captured[1] is 2024 && captured[2] == null, "missing month defaults and blank department means all");
await service.GetListAsync(kyChamCongId: 52, maNhanVien: " NV0001 ");
Check(captured![0] is null && captured[1] is null && captured[3] is 52L && (string?)captured[4] == "NV0001",
    "explicit period ID bypasses current month defaults");
var before = calls;
Check(!(await service.GetListAsync(kyChamCongId: 0)).IsResults
    && !(await service.GetListAsync(maNhanVien: " ")).IsResults && calls == before, "reject invalid period and employee filters");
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
    var parameters = (SqlParameter[])args[3]!;
    Check(method == "ExecuteReaderAsync" && sql.Contains("dbo.VwChiTietBangChamCongThang")
        && !sql.Contains("TOP", StringComparison.OrdinalIgnoreCase), "query supplied view without truncating employees");
    Check(sql.Contains("v.Thang = @Thang") && sql.Contains("v.Nam = @Nam")
        && sql.Contains("m.KyChamCongId = @KyChamCongId") && sql.Contains("v.MaNhanVien = @MaNhanVien")
        && sql.Contains("v.NgayChot IS NULL"), "apply exact period and employee filters and handle unclosed periods");
    Check((int)parameters.Single(p => p.ParameterName == "@Thang").Value == 12
        && (int)parameters.Single(p => p.ParameterName == "@Nam").Value == 2025, "bind historical period");
    var department = parameters.Single(p => p.ParameterName == "@MaBoPhan");
    Check(department.SqlDbType == SqlDbType.Char && department.Size == 2 && department.Value == DBNull.Value,
        "bind typed nullable department");
    var employee = parameters.Single(p => p.ParameterName == "@MaNhanVien");
    Check(employee.SqlDbType == SqlDbType.Char && employee.Size == 6 && (string)employee.Value == "NV0001",
        "bind the exact employee code");
    return Task.FromResult(new List<BangCongThangDto>());
};
await new BangCongThangData(db).GetListAsync(12, 2025, null, 52, "NV0001", default);

var table = new DataTable();
foreach (var prop in typeof(BangCongThangDto).GetProperties())
{
    var type = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
    table.Columns.Add(prop.Name, type == typeof(long) ? typeof(int) : type);
}
var row = table.NewRow();
row["MaNhanVien"] = "000001"; row["Ho"] = "Nguyễn"; row["Ten"] = "An";
row["Thang"] = 12; row["Nam"] = 2025;
row["TuNgay"] = new DateTime(2025, 11, 21); row["DenNgay"] = new DateTime(2025, 12, 20);
row["SoNgayCongThucTe"] = 20.25m; row["SoNgayNghiHuongLuong"] = 1.5m; row["TongSoNgayHuongLuong"] = 21.75m;
row["SoPhutTangCa"] = 10000;
table.Rows.Add(row);
using (var reader = table.CreateDataReader()) rows = await reader.MapToListAsync<BangCongThangDto>();
var mapped = rows.Single();
Check(mapped.Ho == "Nguyễn" && mapped.SoPhutTangCa == 10000L,
    "map view columns, Unicode names and SQL INT minutes");
Check(mapped.SoNgayCongThucTe == 20.25m && mapped.SoNgayNghiHuongLuong == 1.5m && mapped.TongSoNgayHuongLuong == 21.75m,
    "preserve fractional attendance totals");
Check(mapped.NgayChot == null && mapped.SoNgayNghiKhongHuongLuong == null && mapped.SoNgayDiMuon == null, "preserve SQL NULL values");
Check(mapped.TuNgay == new DateTime(2025, 11, 21) && mapped.DenNgay == new DateTime(2025, 12, 20), "preserve cross-month period dates");

var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization();
services.AddSingleton<IBangCongThangServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<BangCongThangQueries>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
var filterDefinition = schema.Split("bangCongThang(")[1].Split(")")[0];
Check(schema.Contains("bangCongThang(") && filterDefinition.Contains("thang: Int") && !filterDefinition.Contains("Int!")
    && schema.Contains("nam: Int") && schema.Contains("maBoPhan: String"), "GraphQL exposes optional filters");
foreach (var document in new[]
{
    "{ bangCongThang { isResults message data { maNhanVien thang nam tongSoNgayHuongLuong } } }",
    "query($thang: Int, $nam: Int, $maBoPhan: String, $ky: Long, $ma: String) { bangCongThang(thang: $thang, nam: $nam, maBoPhan: $maBoPhan, kyChamCongId: $ky, maNhanVien: $ma) { isResults data { maNhanVien tuNgay denNgay soNgayCongThucTe tongSoNgayHuongLuong } } }"
})
{
    var request = OperationRequestBuilder.New().SetDocument(document).SetUser(user)
        .SetVariableValues(new Dictionary<string, object?> { ["thang"] = 12, ["nam"] = 2025, ["maBoPhan"] = "01", ["ky"] = 52L, ["ma"] = "NV0001" }).Build();
    var result = (await executor.ExecuteAsync(request)).ExpectOperationResult();
    Check(result.Errors is null or { Count: 0 } && result.Data != null, "authenticated GraphQL query executes");
}
Check(captured![0] is 12 && captured[1] is 2025 && (string?)captured[2] == "01" && captured[3] is 52L && (string?)captured[4] == "NV0001", "GraphQL forwards filters including period and employee");
rows = [new() { MaNhanVien = "NV0001", Email = "example@example.invalid" }];
var protectedFields = "{ bangCongThang { data { email soDienThoai } } }";
var restricted = (await executor.ExecuteAsync(OperationRequestBuilder.New()
    .SetDocument(protectedFields).SetUser(user).Build())).ExpectOperationResult();
Check(restricted.Errors is { Count: > 0 }, "contact fields are restricted to Admin and HR");
var hr = new ClaimsPrincipal(new ClaimsIdentity([
    new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, PermissionConstants.POLICY_HR_STAFF)], "test"));
var authorized = (await executor.ExecuteAsync(OperationRequestBuilder.New()
    .SetDocument(protectedFields).SetUser(hr).Build())).ExpectOperationResult();
Check(authorized.Errors is null or { Count: 0 }, "HR can request contact fields");
before = calls;
var anonymous = (await executor.ExecuteAsync("{ bangCongThang { isResults } }")).ExpectOperationResult();
Check(anonymous.Errors is { Count: > 0 } && calls == before, "GraphQL blocks anonymous access");
Console.WriteLine($"ALL {passed} BANG CONG THANG CHECKS PASSED");

public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class FixedTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 12, 31, 18, 0, 0, TimeSpan.Zero);
}

