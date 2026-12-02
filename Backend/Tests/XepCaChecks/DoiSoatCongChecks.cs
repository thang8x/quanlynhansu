using System.Reflection;
using System.Security.Claims;
using System.Data;
using System.Data.Common;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.DoiSoatCong;
using HrmsApi.Constants;
using HrmsApi.Dto.DoiSoat;
using HrmsApi.Dto;
using HrmsApi.Repositories;
using HrmsApi.Repositories.DoiSoatCong;
using HrmsApi.Services.DoiSoat;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

public static class DoiSoatCongChecks
{
    public static async Task Run()
    {
        int passed = 0;
        int calls = 0;
        void Check(bool condition, string name)
        {
            if (!condition) throw new Exception(name);
            passed++;
            Console.WriteLine("PASS " + name);
        }

        var data = DispatchProxy.Create<IDoiSoatCongData, DoiSoatDataStub>();
        var adoNet = DispatchProxy.Create<IAdoNetExecute, DoiSoatDataStub>();
        bool periodLocked = false;
        ((DoiSoatDataStub)(object)adoNet).Handler = (method, args) =>
        {
            Check(method == nameof(IAdoNetExecute.ExecuteProcedureAsync) && (string)args[0]! == "dbo.spTaoKyDoiSoatCong",
                "create mutation calls the configured stored procedure");
            var parameters = ((SqlParameter[])args[1]!).ToDictionary(parameter => parameter.ParameterName);
            Check(parameters["@MaBoPhan"].Value is "01" && parameters["@MaBoPhan"].SqlDbType == SqlDbType.Char
                && parameters["@MaBoPhan"].Size == 2 && parameters["@Thang"].Value is 11 && parameters["@Nam"].Value is 2026,
                "create procedure receives typed department, month and year");
            Check(parameters["@Result"].Direction == ParameterDirection.Output && parameters["@Result"].SqlDbType == SqlDbType.Int
                && parameters["@Msg"].Direction == ParameterDirection.Output && parameters["@Msg"].Size == 100
                && parameters["@Msg"].SqlDbType == SqlDbType.NVarChar, "create procedure uses the current output signature");
            parameters["@Result"].Value = periodLocked ? -1 : 0;
            parameters["@Msg"].Value = periodLocked ? "KY_CHAM_CONG_DA_KHOA" : "SAVE_DB_COMPLETE";
            return Task.FromResult(new StoredProcedureResultDto());
        };
        var db = DispatchProxy.Create<IDbHelper, DoiSoatDataStub>();
        using var summaryRows = new DataTable();
        summaryRows.Columns.Add("KiemTraKyCongId", typeof(long));
        summaryRows.Columns.Add("KyChamCongId", typeof(long));
        summaryRows.Columns.Add("TongCongDat", typeof(int));
        summaryRows.Rows.Add(100L, 42L, 10);
        using var countRows = new DataTable();
        countRows.Columns.Add("Total", typeof(long));
        countRows.Rows.Add(21L);
        using var detailRows = new DataTable();
        detailRows.Columns.Add("MaNhanVien", typeof(string));
        detailRows.Columns.Add("HoTen", typeof(string));
        detailRows.Columns.Add("NgaySinh", typeof(DateTime));
        detailRows.Columns.Add("GioiTinh", typeof(string));
        detailRows.Columns.Add("MaBoPhan", typeof(string));
        detailRows.Columns.Add("TenBoPhan", typeof(string));
        detailRows.Rows.Add("000001", "Nguyen Van An", new DateTime(1990, 1, 2), "1", "01", "Khoa Noi");
        ((DoiSoatDataStub)(object)db).Handler = (method, args) =>
        {
            var pageParameters = ((SqlParameter[])args[3]!).ToDictionary(parameter => parameter.ParameterName);
            if ((string)args[0]! == "dbo.sp_KiemTraCong_TheoKy" && pageParameters["@Mode"].Value is "PREVIEW")
            {
                Check(pageParameters["@KyChamCongId"].Value is 42L && pageParameters["@CreatedBy"].Value is "test",
                    "close preview binds the authenticated actor and exact period");
                pageParameters["@Result"].Value = 1;
                pageParameters["@Msg"].Value = "Co quy tac chan.";
                return Task.FromResult<KiemTraChotCongDto?>(new() { SoDongBiChan = 1, DanhSachMaChan = "W3" });
            }
            if ((string)args[0]! == "dbo.sp_KiemTraCong_TheoKy")
            {
                Check(pageParameters["@KyChamCongId"].Value is 42L && pageParameters["@CreatedBy"].Value is "test"
                    && pageParameters["@Mode"].Value is "CHECK", "attendance evaluator receives period, actor and mode");
                Check(pageParameters["@MaTinhTrangNghiPhepDuyet"].Value is "A"
                    && pageParameters["@TrangThaiKyBiChan"].Value == DBNull.Value
                    && pageParameters["@ChoPhepDuLieuCu"].Value is false && pageParameters["@Msg"].Size == 500,
                    "attendance evaluator binds defaults and expanded SQL output");
                pageParameters["@Result"].Value = 1;
                pageParameters["@Msg"].Value = "Kiem tra cong thanh cong.";
                return Task.FromResult<KiemTraChotCongDto?>(null);
            }
            Check(method == nameof(IDbHelper.ExecuteReaderAsync) && pageParameters["@KyChamCongId"].Value is 42L
                && pageParameters["@Offset"].Value is 20L && pageParameters["@PageSize"].Value is 20,
                "attendance check result reads summary and paged details for the given period");
            return MapCheckResultAsync((Func<DbDataReader, Task<KiemTraCongResult>>)args[1]!);
        };
        async Task<KiemTraCongResult> MapCheckResultAsync(Func<DbDataReader, Task<KiemTraCongResult>> map)
        {
            using var reader = new DataTableReader([summaryRows, countRows, detailRows]);
            return await map(reader);
        }

        var repository = new DoiSoatCongData(db, adoNet);
        ((DoiSoatDataStub)(object)data).Handler = (method, args) =>
        {
            calls++;
            if (method == nameof(IDoiSoatCongData.TaoKyDoiSoatCongAsync))
                return repository.TaoKyDoiSoatCongAsync((string)args[0]!, (int)args[1]!, (int)args[2]!, (CancellationToken)args[3]!);
            if (method == nameof(IDoiSoatCongData.KiemTraCongTheoKyAsync))
                return repository.KiemTraCongTheoKyAsync((long)args[0]!, (string)args[1]!, (string)args[2]!,
                    (string?)args[3], (bool)args[4]!, (CancellationToken)args[5]!);
            if (method == nameof(IDoiSoatCongData.GetKiemTraChotCongAsync))
                return repository.GetKiemTraChotCongAsync((long)args[0]!, (string)args[1]!, (CancellationToken)args[2]!);
            if (method == nameof(IDoiSoatCongData.GetKetQuaKiemTraCongAsync))
                return repository.GetKetQuaKiemTraCongAsync((long)args[0]!, (DoiSoatPageInput)args[1]!, (CancellationToken)args[2]!);

            if (method == nameof(IDoiSoatCongData.GetPhanCongChongCheoAsync))
            {
                Check((long)args[0]! == 42, "period ID forwarded");
                Check(args[1] is CancellationToken, "cancellation token forwarded");
                return Task.FromResult(new List<PhanCongChongCheoDto>
                {
                    new() { MaQuyTac = "C03", PhanCongCaId = 1, PhanCongCaLienQuanId = 2,
                        TrangThaiDanhGia = "ISSUE" }
                });
            }

            if (method == nameof(IDoiSoatCongData.GetIssuesAsync))
            {
                var filter = (DoiSoatIssueFilter)args[1]!;
                Check((long)args[0]! == 42 && filter.MaNhanVien == "000001" && filter.MaBoPhan == "01",
                    "issue filters preserve leading zeroes and use the run ID");
                Check(filter.TuNgay == new DateOnly(2026, 10, 31) && filter.DenNgay == new DateOnly(2026, 11, 1)
                    && filter.PageIndex == 2 && filter.PageSize == 20 && filter.OnlyBlocking,
                    "work date, pagination and blocking filters reach the repository");
                return Task.FromResult(new DoiSoatPage<DoiSoatIssueDto>(2, 20, 21,
                [
                    new() { Id = 100, NgayCong = new DateTime(2026, 10, 31), RowVer = [0, 0, 0, 0, 0, 0, 0, 1] }
                ]));
            }

            throw new Exception("Unexpected data call: " + method);
        };

        var logger = NullLogger<DoiSoatServices>.Instance;
        var hrContext = Context(PermissionConstants.POLICY_HR_STAFF);
        var service = new DoiSoatServices(data, hrContext, logger);
        var result = await service.GetPhanCongChongCheoAsync(42, CancellationToken.None);
        Check(result.IsResults && result.Data is { Count: 1 } && calls == 1,
            "HR can read the overlap preview");

        result = await new DoiSoatServices(data, Context(PermissionConstants.POLICY_ADMIN), logger)
            .GetPhanCongChongCheoAsync(42, CancellationToken.None);
        Check(result.IsResults && calls == 2, "administrator can read the overlap preview");

        var before = calls;
        result = await new DoiSoatServices(data, Context(PermissionConstants.POLICY_HOD), logger)
            .GetPhanCongChongCheoAsync(42, CancellationToken.None);
        Check(!result.IsResults && result.Message == ErrorMessagesCode.Authorization.AccessDenied && calls == before,
            "HOD without scoped access is denied before SQL");

        result = await new DoiSoatServices(data, new HttpContextAccessor(), logger)
            .GetPhanCongChongCheoAsync(42, CancellationToken.None);
        Check(!result.IsResults && result.Message == ErrorMessagesCode.Authorization.AccessDenied && calls == before,
            "unauthenticated caller is denied before SQL");

        result = await new DoiSoatServices(data, Context(PermissionConstants.POLICY_HR_STAFF), logger)
            .GetPhanCongChongCheoAsync(0, CancellationToken.None);
        Check(!result.IsResults && result.Message == ErrorMessagesCode.Common.InvalidInput && calls == before,
            $"invalid period ID is rejected before SQL (success={result.IsResults}, message={result.Message}, calls={calls})");

        using var source = new CancellationTokenSource();
        source.Cancel();
        result = await new DoiSoatServices(data, Context(PermissionConstants.POLICY_HR_STAFF), logger)
            .GetPhanCongChongCheoAsync(42, source.Token);
        Check(!result.IsResults && result.Message == ErrorMessagesCode.System.RequestTimeout && calls == before,
            "pre-cancelled request does not call SQL");

        var invalidDates = await service.GetIssuesAsync(42,
            new() { TuNgay = new(2026, 11, 2), DenNgay = new(2026, 11, 1) }, CancellationToken.None);
        Check(!invalidDates.IsResults && invalidDates.Message == ErrorMessagesCode.Common.InvalidInput && calls == before,
            "inverted work dates are rejected before SQL");
        var invalidPage = await service.GetHistoryAsync(42,
            new() { PageSize = PagingConstants.MaxPageSize + 1 }, CancellationToken.None);
        Check(!invalidPage.IsResults && invalidPage.Message == ErrorMessagesCode.Common.InvalidInput && calls == before,
            "oversized audit pages are rejected before SQL");

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddAuthorization();
        services.AddSingleton<IDoiSoatServices>(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
            .AddTypeExtension<DoiSoatCongQueries>().AddTypeExtension<DoiSoatCongMutations>().AddAuthorization();
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        const string document = """
            query {
              danhSachBatThuongChamCong(doiSoatCongId: 42, input: {
                maNhanVien: " 000001 ", maBoPhan: "01", tuNgay: "2026-10-31", denNgay: "2026-11-01",
                pageIndex: 2, onlyBlocking: true
              }) { isResults data { totalPages items { ngayCong rowVer } } }
            }
            """;
        var request = OperationRequestBuilder.New().SetDocument(document).SetUser(hrContext.HttpContext!.User).Build();
        var response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 },
            "HR GraphQL issue query executes " + string.Join(", ", response.Errors?.Select(error => error.Message) ?? []));
        var payload = ((HotChocolate.Text.Json.ResultDocument)response.Data!.Value.Value!).Data
            .GetProperty("danhSachBatThuongChamCong").GetProperty("data");
        var item = payload.GetProperty("items")[0];
        Check(item.GetProperty("ngayCong").GetString() == "2026-10-31"
            && item.GetProperty("rowVer").GetString() == "AAAAAAAAAAE=" && calls == before + 1,
            "GraphQL preserves work dates and returns Base64 rowversion");
        request = OperationRequestBuilder.New().SetDocument(document)
            .SetUser(Context(PermissionConstants.POLICY_HOD).HttpContext!.User).Build();
        response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is { Count: > 0 } && calls == before + 1, "GraphQL denies HOD before repository access");

        var schema = executor.Schema.ToString();
        foreach (var field in new[] { "danhSachQuyTacDoiSoat", "danhSachLanChayDoiSoat", "chiTietLanChayDoiSoat",
            "danhSachNgoaiLeDoiSoatCong", "lichSuDoiSoatCong" })
            Check(schema.Contains(field), $"schema exposes {field}");

        const string create = """
            mutation {
              taoKyDoiSoatCong(maBoPhan: " 01 ", thang: 11, nam: 2026) {
                isResults message data { result msg }
              }
            }
            """;
        request = OperationRequestBuilder.New().SetDocument(create).SetUser(hrContext.HttpContext!.User).Build();
        response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 },
            "HR can call the create mutation " + string.Join(", ", response.Errors?.Select(error => error.Message) ?? []));
        var resultData = ((HotChocolate.Text.Json.ResultDocument)response.Data!.Value.Value!).Data.GetProperty("taoKyDoiSoatCong");
        Check(resultData.GetProperty("isResults").GetBoolean()
            && resultData.GetProperty("data").GetProperty("result").GetInt32() == 0
            && resultData.GetProperty("data").GetProperty("msg").GetString() == "SAVE_DB_COMPLETE",
            "create mutation returns the stored procedure outputs");
        periodLocked = true;
        var locked = await service.TaoKyDoiSoatCongAsync("01", 11, 2026, CancellationToken.None);
        Check(!locked.IsResults && locked.Data?.Result == -1 && locked.Message == "KY_CHAM_CONG_DA_KHOA",
            "create service preserves a locked period error");
        before = calls;
        var invalidMonth = await service.TaoKyDoiSoatCongAsync("01", 13, 2026, CancellationToken.None);
        Check(!invalidMonth.IsResults && invalidMonth.Message == ErrorMessagesCode.Common.InvalidInput && calls == before,
            "create service rejects invalid months before SQL");
        request = OperationRequestBuilder.New().SetDocument(create)
            .SetUser(Context(PermissionConstants.POLICY_HOD).HttpContext!.User).Build();
        response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is { Count: > 0 } && calls == before, "GraphQL denies HOD before a create operation");

        const string runCheck = """
            mutation { kiemTraCongTheoKy(kyChamCongId: 42) { isResults data { result msg } } }
            """;
        request = OperationRequestBuilder.New().SetDocument(runCheck).SetUser(hrContext.HttpContext!.User).Build();
        response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 }, "attendance check mutation accepts default options "
            + string.Join(", ", response.Errors?.Select(error => error.Message) ?? []));
        var runData = ((HotChocolate.Text.Json.ResultDocument)response.Data!.Value.Value!).Data.GetProperty("kiemTraCongTheoKy");
        Check(runData.GetProperty("isResults").GetBoolean() && runData.GetProperty("data").GetProperty("result").GetInt32() == 1,
            "attendance check interprets procedure result 1 as success");

        const string readCheck = """
            query {
              ketQuaKiemTraCong(kyChamCongId: 42, input: { pageIndex: 2 }) {
                isResults data {
                  tongHop { kyChamCongId tongCongDat }
                  chiTiet { totalRecords items { maNhanVien hoTen ngaySinh gioiTinh maBoPhan tenBoPhan } }
                }
              }
            }
            """;
        request = OperationRequestBuilder.New().SetDocument(readCheck).SetUser(hrContext.HttpContext!.User).Build();
        response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 }, "attendance check read query executes");
        var readData = ((HotChocolate.Text.Json.ResultDocument)response.Data!.Value.Value!).Data
            .GetProperty("ketQuaKiemTraCong").GetProperty("data");
        var employee = readData.GetProperty("chiTiet").GetProperty("items")[0];
        Check(readData.GetProperty("tongHop").GetProperty("tongCongDat").GetInt32() == 10
            && readData.GetProperty("chiTiet").GetProperty("totalRecords").GetInt64() == 21
            && employee.GetProperty("hoTen").GetString() == "Nguyen Van An"
            && employee.GetProperty("ngaySinh").GetString() == "1990-01-02"
            && employee.GetProperty("gioiTinh").GetString() == "1"
            && employee.GetProperty("maBoPhan").GetString() == "01"
            && employee.GetProperty("tenBoPhan").GetString() == "Khoa Noi",
            "attendance result exposes summary, paging and employee display fields");

        const string previewCheck = """
            query {
              kiemTraChotCong(kyChamCongId: 42) {
                isResults data { sanSangChotCong soDongBiChan danhSachMaChan }
              }
            }
            """;
        request = OperationRequestBuilder.New().SetDocument(previewCheck).SetUser(hrContext.HttpContext!.User).Build();
        response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 }, "close preview GraphQL query executes");
        var close = ((HotChocolate.Text.Json.ResultDocument)response.Data!.Value.Value!).Data.GetProperty("kiemTraChotCong");
        Check(close.GetProperty("isResults").GetBoolean()
            && !close.GetProperty("data").GetProperty("sanSangChotCong").GetBoolean()
            && close.GetProperty("data").GetProperty("danhSachMaChan").GetString() == "W3",
            "close preview exposes blockers without treating the read as a failure");

        Console.WriteLine($"DoiSoat checks passed: {passed}");
    }

    private static IHttpContextAccessor Context(string role)
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, "test"), new Claim(ClaimTypes.Role, role)],
            "test");
        return new TestContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(identity)
            }
        };
    }

    private sealed class TestContextAccessor : IHttpContextAccessor
    {
        public HttpContext? HttpContext { get; set; }
    }

    public class DoiSoatDataStub : DispatchProxy
    {
        public Func<string, object?[], object?> Handler { get; set; } = (_, _) => throw new NotImplementedException();

        protected override object? Invoke(MethodInfo? targetMethod, object?[]? args) =>
            Handler(targetMethod?.Name ?? throw new InvalidOperationException("Missing data method."),
                args ?? []);
    }
}
