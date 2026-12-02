using System.Globalization;
using System.IO.Compression;
using System.Net;
using System.Net.Http.Headers;
using System.Reflection;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Xml.Linq;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.DiMuonVeSom;
using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Repositories.DiMuonVeSom;
using HrmsApi.Services.DiMuonVeSom;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using PdfSharp.Pdf.IO;
using Path = System.IO.Path;

public static class ReportChecks
{
    public static async Task Run()
    {
        int passed = 0, calls = 0;
        void Check(bool ok, string label) { if (!ok) throw new Exception(label); passed++; Console.WriteLine("PASS " + label); }
        async Task Reject(Func<Task> action, string code)
        { try { await action(); throw new Exception("Expected " + code); } catch (BusinessException ex) { Check(ex.Message == code, code); } }
        var row = new DiMuonVeSomDto { Thang = 10, Nam = 2026, MaNhanVien = "000001", HoVaTen = "Nguyễn Thị Ánh Tuyết",
            NgaySinh = new(1995, 2, 3), GioiTinh = "Nữ", MaBoPhan = "01", TenBoPhan = "Chăm sóc khách hàng",
            MaCa = "M6", TenCa = "Ca sáng - Chăm sóc khách hàng và tiếp đón", GioBatDau = "06:00:00", GioKetThuc = "12:00:00",
            TinhCaDem = false, NgayChamCong = new(2026, 10, 30), GioVao = "06:15:00", GioRa = "11:55:00", DiTre = 15, VeSom = 5, TinhTrang = "IN_LATE" };
        var unknown = new DiMuonVeSomDto { Thang = 10, Nam = 2026, MaNhanVien = "000002", HoVaTen = "=HYPERLINK(\"https://example.invalid\")",
            MaBoPhan = "02", TenBoPhan = "Lễ tân", GioiTinh = "Nam", GioVao = "-", GioRa = "-" };
        List<DiMuonVeSomDto> rows = [row, unknown];
        var repo = DispatchProxy.Create<IDiMuonVeSomData, ReportStub>();
        DiMuonVeSomFilter? captured = null;
        object?[]? capturedArgs = null;
        bool fail = false;
        ((ReportStub)(object)repo).Handler = (method, a) =>
        {
            calls++; captured = (DiMuonVeSomFilter)a[0]!; capturedArgs = a;
            if (fail) throw new Exception("PRIVATE_DATABASE_DETAILS");
            return method == "GetPageAsync"
                ? Task.FromResult(new DiMuonVeSomPage { Items = rows, PageIndex = (int)a[1]!, PageSize = (int)a[2]!, TotalRecords = 42 })
                : Task.FromResult(rows);
        };
        var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = ReportAuth.Principal("0") } };
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["Reporting:MaxExportRows"] = "100" }).Build();
        var pdf = new DiMuonVeSomPdfWriter(config);
        var service = new DiMuonVeSomService(repo, context, pdf, config, new ReportTime());
        foreach (var invalid in new DiMuonVeSomInput[] { new() { Thang = 0, Nam = 2026 }, new() { Thang = 13, Nam = 2026 }, new() { Thang = 10, Nam = 0 },
            new() { Thang = 10, Nam = 9999 }, new() { Thang = 10, Nam = 2026, MaBoPhan = "ABC" }, new() { Thang = 10, Nam = 2026, Ten = new string('X', 101) },
            new() { Thang = 10, Nam = 2026, Ten = "A\nB" }, new() { Thang = 10, Nam = 2026, PageIndex = 0 }, new() { Thang = 10, Nam = 2026, PageSize = 201 } })
            await Reject(() => service.GetPageAsync(invalid), ErrorMessagesCode.Common.InvalidInput);
        Check(calls == 0, "invalid filters never query data");
        var page = await service.GetPageAsync(new() { Thang = 10, Nam = 2026, Ten = " Nguyễn ", MaBoPhan = " a1 ", PageIndex = 2, PageSize = 10 });
        Check(captured!.Ten == "Nguyễn" && captured.MaBoPhan == "A1" && page.PageIndex == 2 && page.TotalPages == 5,
            "normalize shared filters and return paging metadata");
        context.HttpContext.User = ReportAuth.Principal("4");
        await service.GetPageAsync(new() { Thang = 10, Nam = 2026 });
        Check(captured!.MaBoPhan == "01", "HOD defaults to own department");
        int before = calls;
        await Reject(() => service.ExportPdfAsync(new() { Thang = 10, Nam = 2026, MaBoPhan = "02" }), NghiPhepConstants.AccessDenied);
        await Reject(() => service.ExportExcelAsync(new() { Thang = 10, Nam = 2026, MaBoPhan = "02" }), NghiPhepConstants.AccessDenied);
        Check(calls == before, "both exports enforce scope before querying");
        context.HttpContext.User = ReportAuth.Principal("5");
        await Reject(() => service.GetPageAsync(new() { Thang = 10, Nam = 2026 }), NghiPhepConstants.AccessDenied);
        context.HttpContext.User = new();
        await Reject(() => service.GetPageAsync(new() { Thang = 10, Nam = 2026 }), ErrorMessagesCode.Common.InvalidCurrentUser);
        context.HttpContext.User = ReportAuth.Principal("3");
        using (var canceled = new CancellationTokenSource())
        {
            canceled.Cancel(); before = calls;
            try { await service.ExportExcelAsync(new() { Thang = 10, Nam = 2026 }, canceled.Token); throw new Exception("Expected cancellation"); }
            catch (OperationCanceledException) { Check(calls == before, "cancellation stops export before data read"); }
        }
        var filter = new DiMuonVeSomFilter { Thang = 10, Nam = 2026, Ten = " Nguyễn ", MaBoPhan = " 01 " };
        var excel = await service.ExportExcelAsync(filter);
        Check(captured!.Ten == "Nguyễn" && captured.MaBoPhan == "01" && (int)capturedArgs![1]! == 101,
            "export shares filters and requests all rows with explicit overflow detection");
        Check(excel.FileName == "DiMuonVeSom_2026_10.xlsx" && excel.ContentType.EndsWith("spreadsheetml.sheet"), "Excel filename and media type");
        XNamespace s = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
        XDocument Part(byte[] content, string name)
        { using var zip = new ZipArchive(new MemoryStream(content)); using var part = zip.GetEntry(name)!.Open(); return XDocument.Load(part); }
        var sheet = Part(excel.Content, "xl/worksheets/sheet1.xml");
        XElement Cell(string reference) => sheet.Descendants(s + "c").Single(c => (string?)c.Attribute("r") == reference);
        string Text(string reference) => string.Concat(Cell(reference).Descendants(s + "t").Select(t => t.Value));
        Check(sheet.Descendants(s + "row").Single(r => (string?)r.Attribute("r") == "5").Elements(s + "c").Count() == 20,
            "Excel has all 19 source fields plus sequence number");
        Check(Text("E6") == row.HoVaTen && Text("I6") == row.TenBoPhan && Text("P7") == "-", "Excel preserves Vietnamese and missing punch placeholders");
        Check((string?)Cell("L6").Attribute("s") == "6" && Math.Abs(double.Parse(Cell("L6").Element(s + "v")!.Value, CultureInfo.InvariantCulture) - .25) < .00001
            && (string?)Cell("F6").Attribute("s") == "5", "Excel stores native times and dates");
        Check(Cell("R6").Element(s + "v")!.Value == "15" && Cell("S6").Element(s + "v")!.Value == "5"
            && Cell("N6").Attribute("t")!.Value == "b", "Excel keeps numeric minute counts and nullable boolean");
        Check(!Cell("L7").Elements().Any() && !Cell("N7").Elements().Any(), "Excel SQL NULL is blank");
        Check(!sheet.Descendants(s + "f").Any() && Text("E7").StartsWith("=HYPERLINK"), "untrusted text remains an inline string, never a formula");
        Check(sheet.Descendants(s + "pane").Single().Attribute("topLeftCell")!.Value == "F6"
            && sheet.Descendants(s + "autoFilter").Single().Attribute("ref")!.Value == "A5:T7", "Excel freeze panes and autofilter cover full dataset");
        var pdfFile = await service.ExportPdfAsync(filter);
        using (var document = PdfReader.Open(new MemoryStream(pdfFile.Content), PdfDocumentOpenMode.Import))
            Check(document.PageCount == 1 && document.Pages[0].Width.Point > document.Pages[0].Height.Point, "PDF is a valid landscape report");
        string artifacts = Path.Combine(Directory.GetCurrentDirectory(), "bin", "DiMuonVeSomChecksVerify", "artifacts");
        Directory.CreateDirectory(artifacts);
        await File.WriteAllBytesAsync(Path.Combine(artifacts, "DiMuonVeSom-sample.pdf"), pdfFile.Content);
        await File.WriteAllBytesAsync(Path.Combine(artifacts, "DiMuonVeSom-sample.xlsx"), excel.Content);
        var longRows = Enumerable.Range(1, 100).Select(i => new DiMuonVeSomDto { Thang = 10, Nam = 2026, MaNhanVien = i.ToString("D6"),
            HoVaTen = "Nguyễn Hoàng Thị Ánh Tuyết", NgaySinh = row.NgaySinh, GioiTinh = "Nữ", MaBoPhan = "01", TenBoPhan = row.TenBoPhan,
            MaCa = "N1", TenCa = row.TenCa, GioBatDau = "22:00:00", GioKetThuc = "06:00:00", TinhCaDem = true,
            NgayChamCong = row.NgayChamCong, GioVao = "22:05:00", GioRa = "05:40:00", DiTre = 5, VeSom = 20, TinhTrang = "ABNORMAL" }).ToList();
        byte[] longPdf = pdf.Create(filter, longRows, new(2026, 10, 31, 10, 0, 0));
        using (var document = PdfReader.Open(new MemoryStream(longPdf), PdfDocumentOpenMode.Import))
            Check(document.PageCount > 1, "large PDF paginates instead of clipping rows");
        await File.WriteAllBytesAsync(Path.Combine(artifacts, "DiMuonVeSom-multipage.pdf"), longPdf);
        byte[] emptyPdf = pdf.Create(filter, [], new(2026, 10, 31));
        byte[] emptyExcel = DiMuonVeSomExcelWriter.Create(filter, [], new(2026, 10, 31));
        Check(Part(emptyExcel, "xl/worksheets/sheet1.xml").Descendants(s + "t").Any(t => t.Value.Contains("Không có dữ liệu"))
            && emptyPdf.Length > 1000, "empty exports remain readable reports");
        await File.WriteAllBytesAsync(Path.Combine(artifacts, "DiMuonVeSom-empty.pdf"), emptyPdf);
        rows = Enumerable.Repeat(row, 101).ToList();
        await Reject(() => service.ExportPdfAsync(filter), "REPORT_EXPORT_TOO_MANY_ROWS");
        rows = [row, unknown];

        var services = new ServiceCollection(); services.AddLogging(); services.AddAuthorization();
        services.AddSingleton<IDiMuonVeSomService>(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<DiMuonVeSomQueries>().AddAuthorization();
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        const string query = "{ diMuonVeSom(input: {thang: 10, nam: 2026, ten: \"Nguyễn\", maBoPhan: \"01\"}) { isResults message data { pageIndex pageSize totalRecords totalPages items { thang nam maNhanVien hoVaTen ngaySinh gioiTinh maBoPhan tenBoPhan maCa tenCa gioBatDau gioKetThuc tinhCaDem ngayChamCong gioVao gioRa diTre veSom tinhTrang } } } }";
        var request = OperationRequestBuilder.New().SetDocument(query).SetUser(context.HttpContext.User).Build();
        var operation = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(operation.Errors is null or { Count: 0 } && operation.Data != null, "GraphQL exposes every requested view column with date scalar");
        var body = ((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("diMuonVeSom");
        Check(body.GetProperty("isResults").GetBoolean() && body.GetProperty("data").GetProperty("pageSize").GetInt32() == 20, "GraphQL binds paging defaults");
        before = calls; operation = (await executor.ExecuteAsync(query)).ExpectOperationResult();
        Check(operation.Errors is { Count: > 0 } && calls == before, "GraphQL anonymous access blocked");
        fail = true;
        operation = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        body = ((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("diMuonVeSom");
        Check(!body.GetProperty("isResults").GetBoolean() && body.GetProperty("message").GetString() == ErrorMessagesCode.Common.InternalError, "GraphQL hides database detail");
        fail = false;

        var builder = WebApplication.CreateBuilder(); builder.Logging.ClearProviders(); builder.WebHost.UseUrls("http://127.0.0.1:0");
        builder.Services.AddControllers().AddApplicationPart(typeof(DiMuonVeSomExportController).Assembly);
        builder.Services.AddAuthentication("Test").AddScheme<AuthenticationSchemeOptions, ReportAuth>("Test", _ => { });
        builder.Services.AddAuthorization(); builder.Services.AddHttpContextAccessor();
        builder.Services.AddSingleton(repo); builder.Services.AddSingleton<IConfiguration>(config); builder.Services.AddSingleton(pdf);
        builder.Services.AddSingleton<TimeProvider>(new ReportTime()); builder.Services.AddScoped<IDiMuonVeSomService, DiMuonVeSomService>();
        await using var app = builder.Build(); app.UseAuthentication(); app.UseAuthorization(); app.MapControllers(); await app.StartAsync();
        var address = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.Single();
        using var client = new HttpClient { BaseAddress = new Uri(address) };
        const string url = "/api/di-muon-ve-som/export-";
        before = calls;
        Check((await client.GetAsync(url + "pdf?thang=10&nam=2026")).StatusCode == HttpStatusCode.Unauthorized && calls == before, "HTTP anonymous export blocked");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "0");
        foreach (string format in new[] { "pdf", "excel" })
        {
            var response = await client.GetAsync(url + format + "?thang=10&nam=2026&ten=Nguy%E1%BB%85n&maBoPhan=01");
            Check(response.StatusCode == HttpStatusCode.OK && response.Content.Headers.ContentDisposition!.DispositionType == "attachment"
                && response.Headers.CacheControl!.NoStore && captured!.Ten == "Nguyễn" && captured.MaBoPhan == "01", "HTTP " + format + " download shares Unicode filters and disables caching");
            Check(response.Content.Headers.ContentType!.MediaType == (format == "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"), "HTTP " + format + " media type");
        }
        Check((await client.GetAsync(url + "excel?thang=13&nam=2026")).StatusCode == HttpStatusCode.BadRequest, "HTTP invalid month returns 400");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "4");
        Check((await client.GetAsync(url + "pdf?thang=10&nam=2026&maBoPhan=02")).StatusCode == HttpStatusCode.Forbidden, "HTTP cross-department export returns 403");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", "0"); fail = true;
        var failure = await client.GetAsync(url + "excel?thang=10&nam=2026");
        Check(failure.StatusCode == HttpStatusCode.InternalServerError && !(await failure.Content.ReadAsStringAsync()).Contains("PRIVATE"), "HTTP hides internal errors");
        fail = false; await app.StopAsync();
        Console.WriteLine($"ALL {passed} DI MUON VE SOM CHECKS PASSED");
    }
}

public class ReportStub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class ReportTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 10, 31, 3, 0, 0, TimeSpan.Zero);
}
public sealed class ReportAuth(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logger, UrlEncoder encoder)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public static ClaimsPrincipal Principal(string role) => new(new ClaimsIdentity(
        [new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, role), new Claim("MaBoPhan", "01")], "test"));
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        string? header = Request.Headers.Authorization;
        if (header == null || !header.StartsWith("Bearer ")) return Task.FromResult(AuthenticateResult.NoResult());
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(Principal(header[7..]), Scheme.Name)));
    }
}
