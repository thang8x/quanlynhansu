using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.XepCa;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

public static class LeaveShiftQueryChecks
{
    public static async Task Run()
    {
        int passed = 0, calls = 0;
        void Check(bool ok, string label) { if (!ok) throw new Exception(label); passed++; Console.WriteLine("PASS " + label); }
        ClaimsPrincipal User(string role, string? employee = "000001", string? department = "01") => new(new ClaimsIdentity(
            new[] { new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, role) }
            .Concat(employee == null ? [] : new[] { new Claim("maNhanVien", employee) })
            .Concat(department == null ? [] : new[] { new Claim("MaBoPhan", department) }), "test"));
        var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = User("0") } };
        var repository = DispatchProxy.Create<IXepCaData, ApprovalStub>();
        var sample = new CaLamViecDonNghiPhepDto { MaCa = "M6", GioBatDau = "06:00:00", GioKetThuc = "12:00:00", QuaDem = false };
        List<CaLamViecDonNghiPhepDto> rows = [sample];
        object?[]? arguments = null;
        bool fail = false;
        ((ApprovalStub)(object)repository).Handler = (method, a) =>
        {
            if (method != "GetCaLamViecDonNghiPhepAsync") throw new Exception(method);
            calls++; arguments = a;
            if (fail) throw new Exception("PRIVATE_DATABASE_DETAILS");
            return Task.FromResult(rows);
        };
        var service = new XepCaServices(repository, NullLogger<XepCaServices>.Instance, new ApprovalUow(), context, new ConfigurationBuilder().Build());
        var day = new DateTime(2026, 10, 30);
        var result = await service.GetCaLamViecDonNghiPhepAsync(" nv0001 ", day.AddHours(10));
        Check(result.IsResults && ReferenceEquals(result.Data, sample) && (string)arguments![0]! == "NV0001"
            && (DateTime)arguments[1]! == day && arguments[2] == null, "query normalizes employee and sends work date without time");
        context.HttpContext.User = User("3");
        Check((await service.GetCaLamViecDonNghiPhepAsync("000002", day)).IsResults && arguments![2] == null, "HR may query another employee");
        context.HttpContext.User = User("4");
        Check((await service.GetCaLamViecDonNghiPhepAsync("000002", day)).IsResults && (string)arguments![2]! == "01", "HOD query filters saved schedule department");
        context.HttpContext.User = User("5");
        Check((await service.GetCaLamViecDonNghiPhepAsync("000001", day)).IsResults && arguments![2] == null, "employee can read own leave-form shift");
        int before = calls;
        Check((await service.GetCaLamViecDonNghiPhepAsync("000002", day)).Message == NghiPhepConstants.AccessDenied && calls == before,
            "employee cannot read someone else's shift");
        foreach (var user in new[] { User("4", department: null), User("5", employee: null), new ClaimsPrincipal() })
        {
            context.HttpContext.User = user;
            Check((await service.GetCaLamViecDonNghiPhepAsync("000002", day)).Message == NghiPhepConstants.AccessDenied && calls == before,
                "missing scope/anonymous identity rejected before SQL");
        }
        context.HttpContext.User = User("0");
        foreach (string invalid in new[] { "", " ", "1234567" })
            Check((await service.GetCaLamViecDonNghiPhepAsync(invalid, day)).Message == ErrorMessagesCode.XepCa.InvalidInput && calls == before, "invalid employee rejected");
        foreach (var invalid in new[] { DateTime.MinValue, new DateTime(1752, 12, 31), DateTime.MaxValue })
            Check((await service.GetCaLamViecDonNghiPhepAsync("000001", invalid)).Message == NghiPhepConstants.InvalidDateRange && calls == before, "invalid work date rejected");
        rows = [];
        result = await service.GetCaLamViecDonNghiPhepAsync("000001", day);
        Check(result.IsResults && result.Data == null, "no assignment returns successful null data");
        rows = [new() { MaCa = "00000" }];
        result = await service.GetCaLamViecDonNghiPhepAsync("000001", day);
        Check(result.IsResults && result.Data!.MaCa == "00000" && result.Data.GioBatDau == null
            && result.Data.GioKetThuc == null && result.Data.QuaDem == null, "placeholder preserves unknown catalogue values");
        rows = [sample, sample];
        Check((await service.GetCaLamViecDonNghiPhepAsync("000001", day)).Message == NghiPhepConstants.MultipleShiftsUnsupported, "ambiguous assignment does not select arbitrary shift");
        fail = true;
        Check((await service.GetCaLamViecDonNghiPhepAsync("000001", day)).Message == ErrorMessagesCode.XepCa.InternalError, "database errors remain private");
        fail = false; rows = [sample];
        var services = new ServiceCollection();
        services.AddLogging(); services.AddAuthorization(); services.AddSingleton<IXepCaServices>(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<XepCaQueries>().AddAuthorization();
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        var schema = executor.Schema.ToString();
        Check(schema.Contains("caLamViecDonNghiPhep(") && schema.Contains("ngay: Date!"), "GraphQL accepts calendar date");
        const string document = "{ caLamViecDonNghiPhep(maNhanVien: \"000001\", ngay: \"2026-10-30\") { isResults message data { maCa gioBatDau gioKetThuc quaDem } } }";
        var request = OperationRequestBuilder.New().SetDocument(document).SetUser(context.HttpContext.User).Build();
        var operation = (await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(operation.Errors is null or { Count: 0 } && operation.Data != null, "GraphQL Date binds to work date");
        var body = ((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("caLamViecDonNghiPhep");
        Check(body.GetProperty("isResults").GetBoolean() && body.GetProperty("data").GetProperty("gioBatDau").GetString() == "06:00:00"
            && !body.GetProperty("data").GetProperty("quaDem").GetBoolean(), "GraphQL returns clock strings and boolean overnight flag");
        before = calls;
        operation = (await executor.ExecuteAsync(document)).ExpectOperationResult();
        Check(operation.Errors is { Count: > 0 } && calls == before, "anonymous GraphQL query blocked");
        Console.WriteLine($"ALL {passed} LEAVE SHIFT QUERY CHECKS PASSED");
    }
}
