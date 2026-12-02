using System.Globalization;
using System.IO.Compression;
using System.Net;
using System.Net.Http.Headers;
using System.Reflection;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Xml.Linq;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers.BangTongHopNgay;
using HrmsApi.Dto.BangTongHopNgay;
using HrmsApi.Dto.NgayLe;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BangTongHopNgay;
using HrmsApi.Services.BangTongHopNgay;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

int passed = 0;
void Check(bool condition, string message)
{
    if (!condition) throw new Exception(message);
    passed++;
    Console.WriteLine("PASS " + message);
}
async Task Rejected(Func<Task> action, string code)
{
    try { await action(); throw new Exception("Expected " + code); }
    catch (BusinessException ex) { Check(ex.Message == code, "reject " + code); }
}
XNamespace s = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
XDocument Read(byte[] bytes, string path)
{
    using var stream = new MemoryStream(bytes);
    using var zip = new ZipArchive(stream, ZipArchiveMode.Read);
    using var part = zip.GetEntry(path)!.Open();
    return XDocument.Load(part);
}
XElement Cell(XDocument sheet, string address) => sheet.Descendants(s + "c").Single(c => (string?)c.Attribute("r") == address);
string Text(XDocument sheet, string address) => string.Concat(Cell(sheet, address).Descendants(s + "t").Select(t => t.Value));
decimal Number(XDocument sheet, string address) => decimal.Parse(Cell(sheet, address).Element(s + "v")!.Value, CultureInfo.InvariantCulture);

var rows = new List<BangTongHopNgayDto>
{
    new() { MaNhanVien = "000001", Ho = "Nguyễn", TenDem = "Thị", Ten = "An", MaBoPhan = "01", TenBoPhan = "Lễ tân",
        NgayChamCong = new(2024, 2, 1), MaCa = "C2", HienThiCa = "Chiều", SoGioLamViec = 4, OTNgayThuong = .75m },
    new() { MaNhanVien = "000001", Ho = "Nguyễn", TenDem = "Thị", Ten = "An", MaBoPhan = "01", TenBoPhan = "Lễ tân",
        NgayChamCong = new(2024, 2, 1), MaCa = "C1", HienThiCa = "Sáng", SoGioLamViec = 8, OTNgayThuong = 1.25m },
    new() { MaNhanVien = "000001", Ho = "Nguyễn", TenDem = "Thị", Ten = "An", MaBoPhan = "01", TenBoPhan = "Lễ tân",
        NgayChamCong = new(2024, 2, 2), NgayNghiPhep = .5m, NgayNghiHuongLuong = .5m },
    new() { MaNhanVien = "000001", Ho = "Nguyễn", TenDem = "Thị", Ten = "An", MaBoPhan = "01", TenBoPhan = "Lễ tân",
        NgayChamCong = new(2024, 2, 3), NghiLe = 1, NgayNghiHuongLuong = 1, OTNgayLe = 3.5m },
    new() { MaNhanVien = "000001", Ho = "Nguyễn", TenDem = "Thị", Ten = "An", MaBoPhan = "01", TenBoPhan = "Lễ tân",
        NgayChamCong = new(2024, 2, 4), NgayNghiKhongHuongLuong = 1.5m },
    new() { MaNhanVien = "000002", Ho = "Trần", Ten = "Bình", MaBoPhan = "02", TenBoPhan = "Buồng phòng",
        NgayChamCong = new(2024, 2, 29), HienThiCa = "=HYPERLINK(\"https://example.invalid\")", SoGioLamViec = 7.5m },
};
var holidayRows = new List<NgayLeDto>
{
    new() { TuNgay = new(2024, 1, 30), DenNgay = new(2024, 2, 2), TrangThai = true },
    new() { TuNgay = new(2024, 2, 14), DenNgay = new(2024, 2, 14), TrangThai = false },
    new() { TuNgay = new(2024, 2, 28), DenNgay = new(2024, 3, 2), TrangThai = true }
};
int calls = 0;
bool fail = false;
object?[]? captured = null;
var daily = DispatchProxy.Create<IBangTongHopNgayData, Stub>();
((Stub)(object)daily).Handler = (_, args) =>
{
    calls++; captured = args;
    if (fail) throw new InvalidOperationException("PRIVATE_DATABASE_DETAIL");
    return Task.FromResult(rows);
};
var holidays = DispatchProxy.Create<IBangChamCongExcelData, Stub>();
((Stub)(object)holidays).Handler = (_, args) =>
{
    Check((DateTime)args[0]! == new DateTime(2024, 2, 1) && (DateTime)args[1]! == new DateTime(2024, 2, 29),
        "holiday range is the whole leap month");
    return Task.FromResult(holidayRows);
};
var user = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "tester")], "test"));
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = user } };
var service = new BangChamCongExcelService(daily, holidays, context, new FixedTime());
foreach (var (month, year) in new[] { (0, 2024), (13, 2024), (1, 0), (1, 10000) })
    await Rejected(() => service.ExportAsync(month, year), ErrorMessagesCode.Common.InvalidInput);
await Rejected(() => service.ExportAsync(2, 2024, "ABC"), ErrorMessagesCode.Common.InvalidInput);
await Rejected(() => service.ExportAsync(2, 2024, maNhanVien: "1234567"), ErrorMessagesCode.Common.InvalidInput);
Check(calls == 0, "invalid input never queries attendance");
context.HttpContext.User = new();
await Rejected(() => service.ExportAsync(2, 2024), ErrorMessagesCode.Common.InvalidCurrentUser);
context.HttpContext.User = user;
using (var canceled = new CancellationTokenSource())
{
    canceled.Cancel();
    try { await service.ExportAsync(2, 2024, cancellationToken: canceled.Token); throw new Exception("Expected cancellation"); }
    catch (OperationCanceledException) { Check(calls == 0, "canceled request never queries attendance"); }
}
var file = await service.ExportAsync(2, 2024, " a1 ", " nv0001 ");
Check((string?)captured![2] == "A1" && (string?)captured[3] == "NV0001", "normalize and forward optional filters");
Check(file.FileName == "BangChamCong_2024_02.xlsx", "download filename includes selected period");
var sheet = Read(file.Content, "xl/worksheets/sheet1.xml");
var styles = Read(file.Content, "xl/styles.xml");
Check(Text(sheet, "A1") == "Ahoy Hoi An Resort Boutique" && Text(sheet, "A3").Contains("THÁNG 02 NĂM 2024"), "company and Vietnamese title");
Check(Text(sheet, "B7") == "Nguyễn Thị An" && Text(sheet, "C7") == "Lễ tân" && Number(sheet, "A8") == 2, "one row per employee");
Check(Text(sheet, "D7") == "Sáng\nChiều", "multiple shifts preserved in one day cell");
Check(Text(sheet, "E7") == "AL" && Text(sheet, "F7") == "PH" && Text(sheet, "G7") == "DO", "leave symbol fallback");
Check(Text(sheet, "H7") == "", "missing day stays blank");
Check(Number(sheet, "AF6") == 29 && Text(sheet, "AG5") == "AL", "leap month has exactly 29 day columns");
decimal[] expected = [.5m, 1.5m, 1, 0, 3, 1.5m, 2, 3.5m, 3];
string[] summaryColumns = ["AG", "AH", "AI", "AJ", "AK", "AL", "AM", "AN", "AO"];
Check(summaryColumns.Select(c => Number(sheet, c + "7")).SequenceEqual(expected), "fractional totals; paid attendance does not double count AL/PH or add OT");
Check(Number(sheet, "AO8") == .9375m, "paid attendance retains fractional precision");
Check(new[] { "D7", "E7", "AE7", "AF7" }.All(a => (string?)Cell(sheet, a).Attribute("s") == "6"), "inclusive holidays across month boundaries");
Check((string?)Cell(sheet, "G7").Attribute("s") == "6" && (string?)Cell(sheet, "Q7").Attribute("s") == "5", "Sundays shaded; inactive holidays ignored");
Check((string?)Cell(sheet, "G6").Attribute("s") == "4", "Sunday header shaded");
Check(styles.Descendants(s + "fgColor").Any(c => (string?)c.Attribute("rgb") == "FFD9D9D9"), "gray fill defined");
Check((string?)sheet.Descendants(s + "pane").Single().Attribute("topLeftCell") == "D7"
    && (string?)sheet.Descendants(s + "pageSetup").Single().Attribute("orientation") == "landscape", "freeze panes and landscape printing");
Check(new[] { "Hội An, ngày 01 tháng 01 năm 2027", "Giám đốc", "Người lập bảng" }
    .All(label => sheet.Descendants(s + "t").Any(t => t.Value == label)), "signatures and preparation date use Vietnam date");
Check(!sheet.Descendants(s + "f").Any() && Text(sheet, "AF8").StartsWith("=HYPERLINK"), "database text cannot become a formula");
foreach (var (month, year, count) in new[] { (2, 2023, 28), (2, 2024, 29), (4, 2024, 30), (1, 2024, 31), (12, 9999, 31) })
{
    var empty = Read(BangChamCongExcelWriter.Create(month, year, [], [], new(2026, 10, 29)), "xl/worksheets/sheet1.xml");
    var header = empty.Descendants(s + "row").Single(r => (string?)r.Attribute("r") == "6");
    Check(header.Elements(s + "c").Count(c => c.Element(s + "v") != null) == count
        && Text(empty, "A7").Contains("Không có dữ liệu"), $"{count} days and usable empty template for {month}/{year}");
}
rows.Add(new() { MaNhanVien = "000001", NgayChamCong = new(2024, 1, 31) });
await Rejected(() => service.ExportAsync(2, 2024), "BANG_CHAM_CONG_NON_CALENDAR_PERIOD");
rows.RemoveAt(rows.Count - 1);
var db = DispatchProxy.Create<IDbHelper, Stub>();
((Stub)(object)db).Handler = (_, args) =>
{
    string sql = (string)args[0]!;
    var parameters = (SqlParameter[])args[2]!;
    Check(sql.Contains("[TrangThai] = 1") && sql.Contains("[TuNgay] <= @DenNgay")
        && sql.Contains("[DenNgay] >= @TuNgay") && !sql.Contains("[Nam] ="), "holiday SQL uses active inclusive overlap");
    Check(parameters.All(p => p.SqlDbType == System.Data.SqlDbType.Date)
        && (DateTime)parameters[1].Value == new DateTime(2024, 2, 29), "holiday dates parameterized");
    return Task.FromResult(new List<NgayLeDto>());
};
await new BangChamCongExcelData(db).GetNgayLeAsync(new(2024, 2, 1), new(2024, 2, 29));

// Exercise MVC route binding, authentication, error handling and download headers.
var builder = WebApplication.CreateBuilder();
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddControllers().AddApplicationPart(typeof(BangChamCongExcelController).Assembly);
builder.Services.AddAuthentication("Test").AddScheme<AuthenticationSchemeOptions, TestAuthentication>("Test", _ => { });
builder.Services.AddAuthorization();
builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton(daily);
builder.Services.AddSingleton(holidays);
builder.Services.AddSingleton<TimeProvider>(new FixedTime());
builder.Services.AddScoped<IBangChamCongExcelService, BangChamCongExcelService>();
await using var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization(); app.MapControllers();
await app.StartAsync();
var address = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.Single();
using var client = new HttpClient { BaseAddress = new Uri(address) };
int before = calls;
var response = await client.GetAsync("/api/bang-cham-cong/export-excel?thang=2&nam=2024");
Check(response.StatusCode == HttpStatusCode.Unauthorized && calls == before, "HTTP rejects anonymous download before DB query");
client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "test");
response = await client.GetAsync("/api/bang-cham-cong/export-excel?thang=2&nam=2024");
var downloaded = await response.Content.ReadAsByteArrayAsync();
Check(response.IsSuccessStatusCode && response.Content.Headers.ContentType?.MediaType == BangChamCongExcelFile.ContentType
    && response.Content.Headers.ContentDisposition?.FileNameStar == file.FileName
    && Read(downloaded, "xl/worksheets/sheet1.xml").Root != null, "HTTP returns XLSX attachment with correct headers");
before = calls;
response = await client.GetAsync("/api/bang-cham-cong/export-excel?thang=13&nam=2024");
Check(response.StatusCode == HttpStatusCode.BadRequest && calls == before, "HTTP invalid period returns 400 before DB query");
response = await client.GetAsync("/api/bang-cham-cong/export-excel?thang=2");
Check(response.StatusCode == HttpStatusCode.BadRequest && calls == before, "HTTP requires year");
fail = true;
response = await client.GetAsync("/api/bang-cham-cong/export-excel?thang=2&nam=2024");
var error = await response.Content.ReadAsStringAsync();
Check(response.StatusCode == HttpStatusCode.InternalServerError && error.Contains("INTERNAL_ERROR") && !error.Contains("PRIVATE"), "HTTP hides database details");
await app.StopAsync();
if (args.Length > 0)
{
    string path = Path.GetFullPath(args[0]);
    Directory.CreateDirectory(Path.GetDirectoryName(path)!);
    await File.WriteAllBytesAsync(path, file.Content);
    Console.WriteLine("SAMPLE " + path);
}
Console.WriteLine($"ALL {passed} EXCEL EXPORT CHECKS PASSED");

public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class FixedTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 12, 31, 18, 0, 0, TimeSpan.Zero);
}
public sealed class TestAuthentication(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logger, UrlEncoder encoder)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync() => Task.FromResult(
        Request.Headers.Authorization == "Bearer test"
            ? AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(new ClaimsIdentity(
                [new Claim(ClaimTypes.NameIdentifier, "tester")], Scheme.Name)), Scheme.Name))
            : AuthenticateResult.NoResult());
}
