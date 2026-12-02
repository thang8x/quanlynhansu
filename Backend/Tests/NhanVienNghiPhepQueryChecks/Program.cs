using System.Data;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.NhanVienNghiPhep;
using HrmsApi.Dto.NhanVienNghiPhep;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NhanVienNghiPhep;
using HrmsApi.Services.NhanVienNghiPhep;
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
ClaimsPrincipal User(string role, string? department = "01") => new(new ClaimsIdentity(
    new[] { new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, role) }
        .Concat(department == null ? [] : new[] { new Claim("MaBoPhan", department) }), "test"));
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = User("0") } };
var repo = DispatchProxy.Create<INhanVienNghiPhepQueryData, Stub>();
var sample = new LichSuNhanVienNghiPhepDto
{
    Id = 1, MaNhanVien = "000001", Ho = " Nguyễn ", TenDem = "Thị", Ten = "An", NgaySinh = new(1995, 1, 1),
    MaBoPhan = "01", TenBoPhan = "Lễ tân", MaChucVu = "0001", TenChucVu = "Nhân viên",
    NgayDangKyLichNghi = new(2026, 10, 20), TuNgay = new(2026, 10, 28), DenNgay = new(2026, 10, 30),
    SoNgayNghi = 2.5m, LyDoNghi = "Việc gia đình", TinhTrang = "N"
};
int calls = 0;
bool fail = false;
object?[]? historyArgs = null;
object?[]? statisticsArgs = null;
((Stub)(object)repo).Handler = (method, args) =>
{
    calls++;
    if (fail) throw new Exception("PRIVATE_DATABASE_DETAILS");
    if (method == "GetHistoryAsync")
    {
        historyArgs = args;
        return Task.FromResult(new LichSuNhanVienNghiPhepPage { PageIndex = (int)args[5]!, PageSize = (int)args[6]!, TotalRecords = 21, Items = [sample] });
    }
    statisticsArgs = args;
    return Task.FromResult(new ThongKeNghiPhepCuaNhanVienDto { DonDuocTao = 3, DonDuocDuyet = 2, DonHuy = 1 });
};
var service = new NhanVienNghiPhepQueryService(repo, context, NullLogger<NhanVienNghiPhepQueryService>.Instance, new FixedTime());
var history = await service.GetHistoryAsync();
Check(history.IsResults && history.Data!.Items.Count == 1 && history.Data.TotalPages == 2
    && (int)historyArgs![0]! == 0 && (int)historyArgs[1]! == 0 && historyArgs[2] == null, "admin preserves current default month/year contract");
Check(history.Data!.Items[0].HoTen == "Nguyễn Thị An" && sample.NguoiDuyetDon == null,
    "full name and unapproved approver preserved");
await service.GetHistoryAsync(new() { Thang = 10, Nam = 2026, MaBoPhan = " a1 ", TinhTrang = " n ", PageIndex = 2, PageSize = 10 });
Check((int)historyArgs![0]! == 10 && (int)historyArgs[1]! == 2026
    && (string?)historyArgs[2] == "A1" && (string?)historyArgs[4] == "N" && (int)historyArgs[5]! == 2, "normalize filters and include the full last calendar day");
await service.GetEmployeeHistoryAsync(" nv0001 ");
Check((string?)historyArgs![3] == "NV0001", "employee history requires and normalizes employee code");
await service.GetHistoryAsync(new() { Thang = 2, Nam = 2024 });
Check((int)historyArgs![0]! == 2 && (int)historyArgs[1]! == 2024, "history forwards selected month and year");
await service.GetEmployeeHistoryAsync("000001", new() { Thang = 12, Nam = 2025 });
Check((int)historyArgs![0]! == 12 && (int)historyArgs[1]! == 2025 && (string?)historyArgs[3] == "000001", "employee history forwards month/year and employee");
int before = calls;
foreach (var invalid in new LichSuNhanVienNghiPhepInput[]
{
    new() { PageIndex = 0 }, new() { PageSize = 0 }, new() { PageSize = 201 }, new() { MaBoPhan = "ABC" },
    new() { MaNhanVien = "1234567" }, new() { TinhTrang = "X" }
}) Check(!(await service.GetHistoryAsync(invalid)).IsResults && calls == before, "reject invalid history input before SQL");
Check(!(await service.GetEmployeeHistoryAsync(" ")).IsResults && calls == before, "empty employee cannot fall back to all employees");
Check(!(await service.GetEmployeeHistoryAsync("000001", new() { MaNhanVien = "000002" })).IsResults && calls == before,
    "conflicting employee filters rejected");
context.HttpContext.User = User("4");
await service.GetHistoryAsync();
Check((string?)historyArgs![2] == "01", "HOD automatically constrained to own saved department");
await service.GetStatisticsAsync("000001");
Check((string?)statisticsArgs![3] == "01", "HOD statistics also constrained to department");
before = calls;
Check((await service.GetHistoryAsync(new() { MaBoPhan = "02" })).Message == NghiPhepConstants.AccessDenied && calls == before,
    "HOD cannot select another department");
context.HttpContext.User = User("4", null);
Check((await service.GetStatisticsAsync("000001")).Message == NghiPhepConstants.AccessDenied && calls == before, "HOD without department denied");
foreach (var role in new[] { "1", "2", "5" })
{
    context.HttpContext.User = User(role);
    Check((await service.GetHistoryAsync()).Message == NghiPhepConstants.AccessDenied
        && (await service.GetStatisticsAsync("000001")).Message == NghiPhepConstants.AccessDenied && calls == before, "preserve existing leave read access for role " + role);
}
context.HttpContext.User = new();
Check((await service.GetHistoryAsync()).Message == NghiPhepConstants.AccessDenied && calls == before, "service rejects anonymous identity");
context.HttpContext.User = User("3");
await service.GetHistoryAsync();
Check(historyArgs![2] == null, "HR can read every department");

async Task Range(ThongKeNghiPhepInput? input, DateTime from, DateTime to, string name)
{
    var result = await service.GetStatisticsAsync(" nv0001 ", input);
    Check(result.IsResults && result.Data!.MaNhanVien == "NV0001" && result.Data.TuNgay == from && result.Data.DenNgay == to
        && (DateTime)statisticsArgs![0]! == from && (DateTime)statisticsArgs[1]! == to.AddDays(1), name);
    Check(result.Data!.DonDuocTao == 3 && result.Data.DonDuocDuyet == 2 && result.Data.DonHuy == 1, "return separate N/A/C counters");
}
await Range(null, new(2026, 10, 29), new(2026, 10, 29), "default day follows Vietnam date across UTC midnight");
await Range(new() { Ngay = new(2024, 2, 29) }, new(2024, 2, 29), new(2024, 2, 29), "specific leap day");
await Range(new() { TuNgay = new(2026, 10, 1), DenNgay = new(2026, 10, 29) }, new(2026, 10, 1), new(2026, 10, 29), "NGAY also accepts explicit range");
await Range(new() { Mode = NghiPhepTimeMode.KhoangThoiGian, TuNgay = new(2025, 12, 31), DenNgay = new(2026, 1, 1) },
    new(2025, 12, 31), new(2026, 1, 1), "explicit range crosses year boundary");
await Range(new() { Mode = NghiPhepTimeMode.Tuan }, new(2026, 10, 26), new(2026, 11, 1), "current week Monday through Sunday");
await Range(new() { Mode = NghiPhepTimeMode.Tuan, Ngay = new(2027, 1, 3) }, new(2026, 12, 28), new(2027, 1, 3), "Sunday anchor belongs to week beginning in previous year");
await Range(new() { Mode = NghiPhepTimeMode.Thang }, new(2026, 10, 1), new(2026, 10, 31), "current month");
await Range(new() { Mode = NghiPhepTimeMode.Thang, Nam = 2024, Thang = 2 }, new(2024, 2, 1), new(2024, 2, 29), "selected leap month");
await Range(new() { Mode = NghiPhepTimeMode.Nam }, new(2026, 1, 1), new(2026, 12, 31), "current year");
await Range(new() { Mode = NghiPhepTimeMode.Nam, Nam = 2024 }, new(2024, 1, 1), new(2024, 12, 31), "selected leap year");
await Range(new() { Thang = 2, Nam = 2024 }, new(2024, 2, 1), new(2024, 2, 29), "statistics infer month without mode");
await Range(new() { Nam = 2025 }, new(2025, 1, 1), new(2025, 12, 31), "statistics infer full year without mode");
await Range(new() { Thang = 12 }, new(2026, 12, 1), new(2026, 12, 31), "statistics month uses current business year");
var monthlyStatistics = await service.GetStatisticsAsync("000001", new() { Thang = 10, Nam = 2026 });
Check(monthlyStatistics.Data!.Mode == NghiPhepTimeMode.Thang, "response reports inferred month mode");
var yearlyStatistics = await service.GetStatisticsAsync("000001", new() { Nam = 2026 });
Check(yearlyStatistics.Data!.Mode == NghiPhepTimeMode.Nam, "response reports inferred year mode");
before = calls;
foreach (var invalid in new ThongKeNghiPhepInput[]
{
    new() { Mode = (NghiPhepTimeMode)99 }, new() { Mode = NghiPhepTimeMode.KhoangThoiGian },
    new() { TuNgay = new(2026, 1, 1) }, new() { TuNgay = new(2026, 2, 1), DenNgay = new(2026, 1, 1) },
    new() { Mode = NghiPhepTimeMode.Thang, Thang = 13 }, new() { Mode = NghiPhepTimeMode.Nam, Nam = 0 },
    new() { Mode = NghiPhepTimeMode.Nam, Nam = 10000 }, new() { Ngay = DateTime.MinValue }, new() { Ngay = DateTime.MaxValue },
    new() { Mode = NghiPhepTimeMode.Tuan, TuNgay = new(2026, 10, 1), DenNgay = new(2026, 10, 7) },
    new() { Mode = NghiPhepTimeMode.Thang, Ngay = new(2026, 10, 1) },
    new() { Mode = NghiPhepTimeMode.Nam, Thang = 1 },
    new() { Thang = 0 }, new() { Thang = 13 }, new() { Nam = 1752 }, new() { Nam = 9999 },
    new() { Thang = 10, Ngay = new(2026, 10, 1) }, new() { Nam = 2026, TuNgay = new(2026, 1, 1), DenNgay = new(2026, 12, 31) }
}) Check(!(await service.GetStatisticsAsync("000001", invalid)).IsResults && calls == before, "reject invalid or conflicting statistics range before SQL");
Check(!(await service.GetStatisticsAsync(" ")).IsResults && calls == before, "statistics requires employee code");
fail = true;
Check((await service.GetHistoryAsync()).Message == ErrorMessagesCode.Common.InternalError
    && (await service.GetStatisticsAsync("000001")).Message == ErrorMessagesCode.Common.InternalError, "both queries hide private database errors");
fail = false;

// Execute ADO mapping using the exact columns of the supplied view.
var table = new DataTable();
foreach (var prop in typeof(LichSuNhanVienNghiPhepDto).GetProperties().Where(p => p.CanWrite))
    table.Columns.Add(prop.Name, Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType);
var row = table.NewRow();
row["Id"] = 7L; row["MaNhanVien"] = "000001"; row["Ho"] = "Nguyễn"; row["Ten"] = "An";
row["SoNgayNghi"] = .5m; row["TinhTrang"] = "N";
table.Rows.Add(row);
using (var reader = table.CreateDataReader())
{
    var mapped = (await reader.MapToListAsync<LichSuNhanVienNghiPhepDto>()).Single();
    Check(table.Columns.Count == 18 && mapped.SoNgayNghi == .5m && mapped.NgayDuyet == default && mapped.NguoiDuyetDon == null, "map all 18 view columns, fractional leave and SQL NULL approvers");
}
var db = DispatchProxy.Create<IDbHelper, Stub>();
int historyQueries = 0;
((Stub)(object)db).Handler = (method, args) =>
{
    string sql = (string)args[0]!;
    var parameters = (SqlParameter[])args[method == "ExecuteReaderAsync" ? 3 : 2]!;
    Check(sql.Contains("dbo.VwLichSuNhanVienNghiPhep") && sql.Contains("[TuNgay] >= @TuNgay")
        && sql.Contains("[TuNgay] < @DenNgayExclusive") && !sql.Contains("[DenNgay] >= @TuNgay"), "SQL filters leave start date with inclusive lower and exclusive upper bounds");
    Check(parameters.Single(p => p.ParameterName == "@MaNhanVien").SqlDbType == SqlDbType.Char
        && parameters.Single(p => p.ParameterName == "@MaNhanVien").Size == 6
        && parameters.Single(p => p.ParameterName == "@TuNgay").SqlDbType == (method == "ExecuteReaderAsync" ? SqlDbType.DateTime2 : SqlDbType.DateTime), "typed employee and date parameters");
    if (method == "ExecuteReaderAsync")
    {
        historyQueries++;
        Check(sql.Contains("COUNT_BIG(*)") && !sql.Contains("MONTH([TuNgay])") && !sql.Contains("YEAR([TuNgay])"), "history count and page share a seekable date range");
        Check(sql.Contains("[NgayDangKyLichNghi] DESC, [Id] DESC") && sql.Contains("OFFSET @Offset")
            && (long)parameters.Single(p => p.ParameterName == "@Offset").Value == 20, "stable SQL paging bound as bigint");
        var count = new DataTable(); count.Columns.Add("TotalRecords", typeof(long)); count.Rows.Add(21L);
        var results = new DataSet(); results.Tables.Add(count); results.Tables.Add(table.Clone());
        return Read();
        async Task<LichSuNhanVienNghiPhepPage> Read()
        {
            using (results)
            using (var reader = results.CreateDataReader())
                return await ((Func<System.Data.Common.DbDataReader, Task<LichSuNhanVienNghiPhepPage>>)args[1]!)(reader);
        }
    }
    Check(parameters.Single(p => p.ParameterName == "@TaoMoi").Value.Equals("N")
        && parameters.Single(p => p.ParameterName == "@DaDuyet").Value.Equals("A")
        && parameters.Single(p => p.ParameterName == "@Huy").Value.Equals("C")
        && sql.Contains("COUNT_BIG(CASE WHEN [TinhTrang] = @TaoMoi THEN 1 END)")
        && !sql.Contains("NgayDangKyLichNghi") && !sql.Contains("NgayDuyet"), "statistics count current N/A/C states using leave dates only");
    return Task.FromResult<ThongKeNghiPhepCuaNhanVienDto?>(new());
};
var actualData = new NhanVienNghiPhepQueryData(db);
var emptyPage = await actualData.GetHistoryAsync(10, 2026, null, "000001", null, 2, 20);
Check(emptyPage.TotalRecords == 21 && emptyPage.Items.Count == 0 && historyQueries == 1, "empty page retains totals with one database round trip");
var emptyStatistics = await actualData.GetStatisticsAsync(new(2026, 10, 1), new(2026, 11, 1), "000001", null);
Check(emptyStatistics.DonDuocTao == 0 && emptyStatistics.DonDuocDuyet == 0 && emptyStatistics.DonHuy == 0, "no matches return zero counts");
var view = LoadQuery.SqlLoadQuery("HrmsApi.Sql.NhanVienNghiPhep.VwLichSuNhanVienNghiPhep.sql");
Check(view.Contains("LEFT JOIN dbo.NhanVien") && !view.Contains("INNER JOIN") && !view.Contains("JOIN dbo.NhanVien hod"), "deployment view preserves unapproved and historical applications");

var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization(); services.AddSingleton<INhanVienNghiPhepQueryService>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<NhanVienNghiPhepQueries>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
string schema = executor.Schema.ToString();
Check(new[] { "lichSuNhanVienNghiPhep(", "xemLichSuNghiPhepTheoNhanVien(", "thongKeNghiPhepCuaNhanVien(" }.All(schema.Contains), "GraphQL exposes all three requested queries");
Check(schema.Contains("KHOANG_THOI_GIAN") && schema.Contains("mode: NghiPhepTimeMode")
    && schema.Contains("thang: Int") && schema.Contains("nam: Int")
    && schema.Contains("pageIndex: Int! = 1") && !schema.Contains("donNghiPhepNam"), "GraphQL input defaults and deferred leave-type counters");
context.HttpContext.User = User("0");
foreach (var document in new[]
{
    "{ lichSuNhanVienNghiPhep { isResults message data { pageIndex pageSize totalRecords totalPages items { id maNhanVien ho tenDem ten hoTen ngaySinh maBoPhan tenBoPhan maChucVu tenChucVu ngayDangKyLichNghi tuNgay denNgay soNgayNghi lyDoNghi ngayDuyet nguoiDuyetDon tinhTrang } } } }",
    "{ xemLichSuNghiPhepTheoNhanVien(maNhanVien: \"000001\", input: {thang: 10, nam: 2026, tinhTrang: \"N\"}) { isResults data { items { id } } } }",
    "{ thongKeNghiPhepCuaNhanVien(maNhanVien: \"000001\") { isResults message data { maNhanVien mode tuNgay denNgay donDuocTao donDuocDuyet donHuy } } }",
    "{ thongKeNghiPhepCuaNhanVien(maNhanVien: \"000001\", input: {mode: KHOANG_THOI_GIAN, tuNgay: \"2026-10-01\", denNgay: \"2026-10-31\"}) { isResults data { tuNgay denNgay donDuocTao } } }",
    "{ thongKeNghiPhepCuaNhanVien(maNhanVien: \"000001\", input: {mode: THANG, thang: 2, nam: 2024}) { isResults data { tuNgay denNgay } } }",
    "{ lichSuNhanVienNghiPhep(input: {thang: 2, nam: 2024}) { isResults data { totalRecords items { id } } } }",
    "{ xemLichSuNghiPhepTheoNhanVien(maNhanVien: \"000001\", input: {thang: 10, nam: 2025}) { isResults data { totalRecords items { id } } } }",
    "{ thongKeNghiPhepCuaNhanVien(maNhanVien: \"000001\", input: {thang: 2, nam: 2024}) { isResults data { mode tuNgay denNgay } } }",
    "{ thongKeNghiPhepCuaNhanVien(maNhanVien: \"000001\", input: {nam: 2025}) { isResults data { mode tuNgay denNgay } } }"
})
{
    var request = OperationRequestBuilder.New().SetDocument(document).SetUser(context.HttpContext.User).Build();
    var result = (await executor.ExecuteAsync(request)).ExpectOperationResult();
    Check(result.Errors is null or { Count: 0 } && result.Data != null, "authenticated GraphQL query executes with real scalar/default binding");
    string field = document.Contains("xemLichSuNghiPhepTheoNhanVien") ? "xemLichSuNghiPhepTheoNhanVien"
        : document.Contains("thongKeNghiPhepCuaNhanVien") ? "thongKeNghiPhepCuaNhanVien" : "lichSuNhanVienNghiPhep";
    var body = ((HotChocolate.Text.Json.ResultDocument)result.Data!.Value.Value!).Data.GetProperty(field);
    Check(body.GetProperty("isResults").GetBoolean(), "GraphQL returns successful service result");
}
before = calls;
foreach (string document in new[]
{
    "{ lichSuNhanVienNghiPhep { isResults } }",
    "{ xemLichSuNghiPhepTheoNhanVien(maNhanVien: \"000001\") { isResults } }",
    "{ thongKeNghiPhepCuaNhanVien(maNhanVien: \"000001\") { isResults } }"
})
{
    var result = (await executor.ExecuteAsync(document)).ExpectOperationResult();
    Check(result.Errors is { Count: > 0 } && calls == before, "GraphQL blocks anonymous access before repository");
}
Console.WriteLine($"ALL {passed} NHAN VIEN NGHI PHEP QUERY CHECKS PASSED");

public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class FixedTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 10, 28, 18, 0, 0, TimeSpan.Zero);
}
