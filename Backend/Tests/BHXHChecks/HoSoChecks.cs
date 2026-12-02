using System.Data;
using System.Data.Common;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.BaoHiemXaHoi;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

public static class HoSoChecks
{
    public static async Task Run()
    {
        int calls = 0;
        bool? stored = true;
        bool fail = false;
        var db = DispatchProxy.Create<IDbHelper, Stub>();
        using var cts = new CancellationTokenSource();
        ((Stub)(object)db).Handler = (name, args) =>
        {
            if (name != "ExecuteReaderAsync") throw new Exception(name);
            calls++;
            if (fail) throw new Exception("PRIVATE_DB_DETAILS");
            var parameters = (SqlParameter[])args[3]!;
            Assert(parameters.Single().Value.Equals("NV0001") && parameters[0].SqlDbType == SqlDbType.Char && parameters[0].Size == 6, "normalized employee parameter");
            Assert(((string)args[0]!).Contains("dbo.BHXHHoSoNhanVien"), "embedded SQL loaded");
            var token = (CancellationToken)args[6]!;
            token.ThrowIfCancellationRequested();
            var table = new DataTable();
            table.Columns.Add("CoHoSo", typeof(bool));
            if (stored.HasValue) table.Rows.Add(stored.Value);
            return Map((Func<DbDataReader, Task<bool?>>)args[1]!, table);
        };
        var service = new BHXHHoSoService(new BHXHHoSoData(db), new HttpContextAccessor(), NullLogger<BHXHHoSoService>.Instance);
        Assert((await service.KiemTraHoSoAsync(" NV0001 ", cts.Token)).Data, "existing record");
        stored = false;
        var absent = await service.KiemTraHoSoAsync("NV0001", cts.Token);
        Assert(absent.IsResults && !absent.Data, "employee without record is successful false");
        stored = null;
        var missing = await service.KiemTraHoSoAsync("NV0001", cts.Token);
        Assert(!missing.IsResults && missing.Message == BHXHHoSoConstants.EmployeeNotFound, "missing employee distinguished");
        int before = calls;
        foreach (var invalid in new[] { null, "", "  ", "NV00001", "NV 001", "NV\u00e9001" })
        {
            var result = await service.KiemTraHoSoAsync(invalid!, cts.Token);
            Assert(!result.IsResults && result.Message == ErrorMessagesCode.Common.InvalidInput, "invalid employee code");
        }
        Assert(calls == before, "invalid codes rejected before SQL");
        fail = true;
        Assert((await service.KiemTraHoSoAsync("NV0001", cts.Token)).Message == ErrorMessagesCode.Common.InternalError, "database details hidden");
        fail = false;
        cts.Cancel();
        try { await service.KiemTraHoSoAsync("NV0001", cts.Token); throw new Exception("Cancellation swallowed"); }
        catch (OperationCanceledException) { Console.WriteLine("PASS cancellation propagated"); }

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddAuthorization(options => options.AddPolicy(BHXHHoSoConstants.View, policy => policy.RequireRole("HR")));
        services.AddSingleton(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddTypeExtension<BHXHHoSoQueries>().AddAuthorization();
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        const string query = "{ kiemTraHoSoBHXH(maNV:\"NV0001\") { isResults message data } }";
        stored = true;
        var user = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Role, "HR")], "test"));
        var response = (await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(query).SetUser(user).Build())).ExpectOperationResult();
        Assert(response.Errors is null or { Count: 0 }, "GraphQL authorized query executes");
        var body = ((HotChocolate.Text.Json.ResultDocument)response.Data!.Value.Value!).Data.GetProperty("kiemTraHoSoBHXH");
        Assert(body.GetProperty("isResults").GetBoolean() && body.GetProperty("data").GetBoolean(), "GraphQL boolean response");
        before = calls;
        Assert((await executor.ExecuteAsync(query)).ExpectOperationResult().Errors is { Count: > 0 }, "anonymous query blocked");
        var denied = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Role, "Other")], "test"));
        Assert((await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(query).SetUser(denied).Build())).ExpectOperationResult().Errors is { Count: > 0 }, "missing view permission blocked");
        Assert(calls == before, "unauthorized calls do not access database");
    }

    private static async Task<bool?> Map(Func<DbDataReader, Task<bool?>> mapper, DataTable table)
    {
        using var reader = table.CreateDataReader();
        return await mapper(reader);
    }

    private static void Assert(bool condition, string label)
    {
        if (!condition) throw new Exception(label);
        Console.WriteLine("PASS HoSo " + label);
    }
}