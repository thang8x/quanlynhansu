using System.Data;
using System.Data.Common;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.ServiceCharge;
using HrmsApi.Dto;
using HrmsApi.Dto.KyLuong;
using HrmsApi.Dto.ServiceCharge;
using HrmsApi.Repositories;
using HrmsApi.Repositories.KyLuong;
using HrmsApi.Repositories.ServiceCharge;
using HrmsApi.Services.ServiceCharge;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

public static class ServiceChargeChecks
{
    private static HttpContextAccessor Context(string role = "0", string actor = "sc-tester") =>
        new() { HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity([
            new Claim(ClaimTypes.NameIdentifier, actor), new Claim(ClaimTypes.Role, role)], "test")) } };

    private static ServiceChargeService Service(IDbHelper db, IUnitOfWorks uow, IHttpContextAccessor context) =>
        new(new ServiceChargeData(db), new KyLuongData(db), uow, context, NullLogger<ServiceChargeService>.Instance);

    public static async Task Run(bool printSchema = false)
    {
        void Check(bool ok, string label)
        {
            if (!ok) throw new Exception(label);
            if (!printSchema) Console.WriteLine("PASS " + label);
        }
        var context = Context();
        var db = DispatchProxy.Create<IDbHelper, PayrollDbStub>();
        var uow = new PayrollUow();
        ServiceChargeDto? saved = null;
        var writes = 0;
        var payrollExists = true;
        var duplicateConfig = false;
        var procedureCalls = 0;
        var procedureCode = 1;
        ((PayrollDbStub)(object)db).Handle = (method, args) =>
        {
            Check(method == "ExecuteReaderAsync", "Service Charge uses cancellable SQL execution");
            var sql = (string)args[0]!;
            var parameters = ((SqlParameter[])args[3]!).ToDictionary(p => p.ParameterName);
            if (sql == "dbo.usp_TinhServiceChargeStaff")
            {
                procedureCalls++;
                Check((CommandType)args[2]! == CommandType.StoredProcedure && args[4] is null && args[5] is null,
                    "procedure runs without an outer transaction");
                Check((long)parameters["@KyChamCongId"].Value == 9007199254740993 &&
                    (string)parameters["@NguoiThucHien"].Value == "sc-tester" && parameters["@NguoiThucHien"].Size == 20 &&
                    parameters["@TrangThaiSCDuocTinh"].SqlDbType == SqlDbType.VarChar &&
                    parameters["@Msg"].Size == 100 && parameters["@Msg"].Direction == ParameterDirection.Output,
                    "legacy parameter receives master.KyLuong and audited typed parameters");
                async Task<bool> Complete()
                {
                    using var reader = new DataTable().CreateDataReader();
                    var value = await ((Func<DbDataReader, Task<bool>>)args[1]!)(reader);
                    // Mô phỏng ADO.NET chỉ gán output sau khi reader đã đóng.
                    parameters["@Result"].Value = procedureCode;
                    parameters["@Msg"].Value = procedureCode == 1 ? "Đã phân bổ" : "Kỳ chưa có công";
                    return value;
                }
                return Complete();
            }
            if (sql.Contains("COUNT(*) AS TotalCount"))
                return MapStaffPageAsync((Func<DbDataReader, Task<ServiceChargeStaffPage>>)args[1]!);
            if (sql.Contains("FROM dbo.KyLuong"))
                return MapAsync((Func<DbDataReader, Task<KyLuongDto?>>)args[1]!, payrollExists
                    ? new KyLuongDto { Id = (long)parameters["@Id"].Value, Nam = 2026, Thang = 11 } : null);
            if (sql.Contains("TOP (2)"))
                return MapListAsync((Func<DbDataReader, Task<List<ServiceChargeDto>>>)args[1]!, saved, duplicateConfig ? 2 : 1);
            if (sql.Contains("INSERT dbo.ServiceChargeMaster") || sql.Contains("UPDATE dbo.ServiceChargeMaster"))
            {
                writes++;
                Check(parameters["@QuyScThang"].SqlDbType == SqlDbType.Decimal
                    && parameters["@QuyScThang"].Precision == 12 && parameters["@QuyScThang"].Scale == 2,
                    "money binds numeric(12,2) explicitly");
                Check(parameters["@KyLuong"].SqlDbType == SqlDbType.BigInt
                    && parameters["@CreatedBy"].Size == 20 && parameters["@CreatedAt"].SqlDbType == SqlDbType.DateTime,
                    "foreign ID and audit match SQL types");
                saved = new ServiceChargeDto();
                foreach (var property in typeof(ServiceChargeDto).GetProperties())
                {
                    var value = parameters["@" + property.Name].Value;
                    if (value != DBNull.Value) property.SetValue(saved, value);
                }
                saved.Id = 21;
            }
            return MapAsync((Func<DbDataReader, Task<ServiceChargeDto?>>)args[1]!, saved);
        };
        var service = Service(db, uow, context);
        Check((await service.GetAsync(42, default)) is { IsResults: true, Data: null }, "lookup distinguishes unconfigured payroll");
        Check((await service.GetPeriodAsync(2026, 11, default)) is { IsResults: true, Data: null }, "monthly lookup supports unconfigured month");
        var input = new ServiceChargeInput { KyLuong = 9007199254740993, QuyScThang = 100.25m };
        var created = await service.SaveAsync(null, input, default);
        Check(created.IsResults && created.Data is { TrangThai: "TEMPORATE", CreatedBy: "sc-tester", UpdatedAt: null,
            QuyScThangTruoc: null, QuyScThang: 100.25m, Nam: 2026, Thang: 11 },
            "create initializes status, derives payroll month and preserves nullable money");
        var createdAt = created.Data!.CreatedAt;
        Check((await service.GetAsync(42, default)).Data?.Id == 21, "lookup reloads persisted configuration");
        duplicateConfig = true;
        Check(!(await service.GetAsync(42, default)).IsResults, "lookup refuses ambiguous duplicate configurations");
        duplicateConfig = false;
        Check((await service.GetPeriodAsync(2026, 11, default)).Data?.Id == 21, "monthly lookup returns configured master");
        Check(!(await service.AllocateAsync(21, 42, "TEMPORATE", default)).IsResults && procedureCalls == 0,
            "mismatched payroll prevents allocation");
        var allocated = await service.AllocateAsync(21, 9007199254740993, "TEMPORATE", default);
        Check(allocated.IsResults && allocated.Data is { Result: 1, Msg: "Đã phân bổ" }, "procedure success code is one with both outputs preserved");
        procedureCode = -1;
        allocated = await service.AllocateAsync(21, 9007199254740993, "TEMPORATE", default);
        Check(!allocated.IsResults && allocated.Data is { Result: -1, Msg: "Kỳ chưa có công" }, "procedure business error preserves output payload");
        Check(!(await service.AllocateAsync(21, 9007199254740993, "FIXING", default)).IsResults && procedureCalls == 2,
            "stale status prevents procedure execution");
        var staffPage = await service.GetStaffAsync(21, 1, 20, default);
        Check(staffPage.Data is { TotalCount: 1, TongTienSC: 100.01m } && staffPage.Data.Items[0].HeSoSC == 1.25m,
            "view projection maps decimal coefficient and paged totals");
        Check(!(await service.GetStaffAsync(21, 0, 20, default)).IsResults, "invalid pagination is rejected");
        var before = writes;
        foreach (var invalid in new[] { 10000000000m, -10000000000m, 1.001m })
            Check(!(await service.SaveAsync(21, new() { KyLuong = 1, QuyScThang = invalid }, default)).IsResults
                && writes == before, "reject money outside numeric precision before writes");
        Check(!(await service.ChangeStatusAsync(21, "COMPLETE", default)).IsResults && writes == before,
            "cannot skip FIXING");
        var fixing = await service.ChangeStatusAsync(21, "FIXING", default);
        Check(fixing.IsResults && fixing.Data?.TrangThai == "FIXING", "TEMPORATE transitions to FIXING");
        input.QuyScThang = 9999999999.99m;
        input.QuyScThangTruoc = -9999999999.99m;
        var updated = await service.SaveAsync(21, input, default);
        Check(updated.IsResults && updated.Data?.CreatedAt == createdAt && updated.Data?.UpdatedBy == "sc-tester"
            && updated.Data.QuyScThangTruoc == -9999999999.99m, "FIXING edits preserve creation audit and accept SQL limits");
        input.QuyScThang = null;
        Check((await service.SaveAsync(21, input, default)).Data?.QuyScThang is null,
            "update can explicitly clear nullable money");
        Check((await service.ChangeStatusAsync(21, "COMPLETE", default)).IsResults, "FIXING transitions to COMPLETE");
        before = writes;
        var completedAt = saved!.UpdatedAt;
        Check((await service.ChangeStatusAsync(21, "COMPLETE", default)).IsResults && writes == before
            && saved.UpdatedAt == completedAt, "repeating a completed status preserves audit");
        Check(!(await service.SaveAsync(21, input, default)).IsResults && writes == before, "completed configuration cannot be edited");
        Check(!(await service.ChangeStatusAsync(21, "TEMPORATE", default)).IsResults, "completed status cannot move backwards");
        payrollExists = false;
        Check(!(await service.SaveAsync(null, input, default)).IsResults && writes == before, "missing payroll prevents creation");
        context.HttpContext!.User = Context("5").HttpContext!.User;
        Check(!(await service.SaveAsync(null, input, default)).IsResults && writes == before, "staff cannot create configuration");
        context.HttpContext.User = Context(actor: new string('x', 21)).HttpContext!.User;
        Check(!(await service.SaveAsync(null, input, default)).IsResults && writes == before, "audit actor is never truncated");
        context.HttpContext.User = Context().HttpContext!.User;

        var services = new ServiceCollection();
        services.AddLogging().AddAuthorization();
        services.AddSingleton(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
            .AddTypeExtension<ServiceChargeMutations>().AddTypeExtension<ServiceChargeQueries>().AddAuthorization();
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        if (printSchema) { Console.WriteLine(executor.Schema.ToString()); return; }
        Check(new[] { "createServiceCharge(", "updateServiceCharge(", "updateTrangThaiServiceCharge(" }
            .All(executor.Schema.ToString().Contains), "schema exposes the three Service Charge APIs");
        payrollExists = true;
        var lookup = (await executor.ExecuteAsync(OperationRequestBuilder.New().SetUser(context.HttpContext.User)
            .SetDocument("query { thongTinServiceCharge(kyLuong: 42) { isResults data { id trangThai } } }").Build())).ExpectOperationResult();
        Check(lookup.Errors is null or { Count: 0 }, "GraphQL exposes authenticated configuration lookup");
        var response = (await executor.ExecuteAsync(OperationRequestBuilder.New().SetUser(context.HttpContext.User)
            .SetDocument("mutation { createServiceCharge(input: {kyLuong: 9007199254740993, quyScThang: 123.45}) { isResults data { id kyLuong trangThai quyScThang } } }")
            .Build())).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 }, "GraphQL accepts bigint and decimal input");
        var denied = (await executor.ExecuteAsync("mutation { updateTrangThaiServiceCharge(id: 21, trangThai: \"FIXING\") { isResults } }"))
            .ExpectOperationResult();
        Check(denied.Errors is { Count: > 0 }, "GraphQL denies anonymous state changes");
    }

    private static async Task<T?> MapAsync<T>(Func<DbDataReader, Task<T?>> map, T? value) where T : class
    {
        var table = new DataTable();
        foreach (var property in typeof(T).GetProperties().Where(p => p.CanWrite))
            table.Columns.Add(property.Name, Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType);
        if (value is not null)
        {
            var row = table.NewRow();
            foreach (var property in typeof(T).GetProperties().Where(p => p.CanWrite))
                row[property.Name] = property.GetValue(value) ?? DBNull.Value;
            table.Rows.Add(row);
        }
        using var reader = table.CreateDataReader();
        return await map(reader);
    }

    private static async Task<List<ServiceChargeDto>> MapListAsync(
        Func<DbDataReader, Task<List<ServiceChargeDto>>> map, ServiceChargeDto? value, int count)
    {
        var table = new DataTable();
        foreach (var property in typeof(ServiceChargeDto).GetProperties())
            table.Columns.Add(property.Name, Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType);
        for (var i = 0; value is not null && i < count; i++)
        {
            var row = table.NewRow();
            foreach (var property in typeof(ServiceChargeDto).GetProperties()) row[property.Name] = property.GetValue(value) ?? DBNull.Value;
            table.Rows.Add(row);
        }
        using var reader = table.CreateDataReader();
        return await map(reader);
    }

    private static async Task<ServiceChargeStaffPage> MapStaffPageAsync(Func<DbDataReader, Task<ServiceChargeStaffPage>> map)
    {
        var totals = new DataTable();
        totals.Columns.Add("TotalCount", typeof(int)); totals.Columns.Add("TongTienSC", typeof(decimal));
        totals.Rows.Add(1, 100.01m);
        var items = new DataTable();
        foreach (var property in typeof(ServiceChargeStaffDto).GetProperties())
            items.Columns.Add(property.Name == "HeSoSC" ? "HesoSC" : property.Name,
                Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType);
        var row = items.NewRow();
        foreach (DataColumn col in items.Columns)
            row[col] = col.DataType == typeof(string) ? "Test" : col.DataType == typeof(long) ? 21L
                : col.DataType == typeof(DateTime) ? new DateTime(1990, 1, 1) : 1.25m;
        items.Rows.Add(row);
        using var reader = new DataTableReader([totals, items]);
        return await map(reader);
    }

    public static async Task RunAllocationSqlAsync()
    {
        var connectionString = Environment.GetEnvironmentVariable("HRMS_SC_TEST_CONNECTION")
            ?? throw new Exception("Thiếu kết nối SQL thử nghiệm.");
        if (!new SqlConnectionStringBuilder(connectionString).InitialCatalog.StartsWith("HRMS_SC_Test_", StringComparison.Ordinal))
            throw new Exception("Chỉ chạy phân bổ trên database thử nghiệm.");
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = connectionString,
            ["ConnectionStrings:AzureConnection"] = connectionString
        }).Build();
        var db = new DbHelper(configuration);
        await using var uow = new UnitOfWorks(db);
        var service = Service(db, uow, Context());
        var period = await service.GetPeriodAsync(2026, 11, default);
        var master = period.Data ?? throw new Exception(period.Message);
        var result = await service.AllocateAsync(master.Id, master.KyLuong, master.TrangThai, default);
        if (!result.IsResults || result.Data?.Result != 1) throw new Exception(result.Data?.Msg ?? result.Message);
        var page1 = (await service.GetStaffAsync(master.Id, 1, 1, default)).Data ?? throw new Exception("Missing page");
        var page2 = (await service.GetStaffAsync(master.Id, 2, 1, default)).Data ?? throw new Exception("Missing page");
        if (page1.TotalCount != 2 || page1.TongTienSC != 100.01m || page1.Items.Count != 1 || page2.Items.Count != 1
            || page1.Items[0].Id == page2.Items[0].Id || page1.Items[0].SoTienSC + page2.Items[0].SoTienSC != 100.01m)
            throw new Exception("View pagination or allocation decimals are incorrect.");
        await db.ExecuteReaderAsync("UPDATE dbo.ServiceChargeMaster SET QuyScThang=NULL;", _ => Task.FromResult(true));
        result = await service.AllocateAsync(master.Id, master.KyLuong, master.TrangThai, default);
        if (result.IsResults || result.Data?.Result != -1 || string.IsNullOrWhiteSpace(result.Data.Msg))
            throw new Exception("Procedure failure did not preserve both output values.");
        Console.WriteLine("PASS actual procedure success/error outputs and view pagination with exact total 100.01");
    }

    public static async Task RunSqlAsync()
    {
        var connectionString = Environment.GetEnvironmentVariable("HRMS_SC_TEST_CONNECTION")
            ?? throw new Exception("Thiếu kết nối SQL thử nghiệm.");
        if (!new SqlConnectionStringBuilder(connectionString).InitialCatalog.StartsWith("HRMS_SC_Test_", StringComparison.Ordinal))
            throw new Exception("Kiểm thử Service Charge chỉ ghi trên database thử nghiệm.");
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = connectionString,
            ["ConnectionStrings:AzureConnection"] = connectionString
        }).Build();
        var db = new DbHelper(configuration);
        await using var uow = new UnitOfWorks(db);
        var service = Service(db, uow, Context());
        var input = new ServiceChargeInput { KyLuong = 42, QuyScThang = 1234567890.12m };
        var created = await service.SaveAsync(null, input, default);
        var id = created.Data?.Id ?? throw new Exception(created.Message);
        if ((await service.GetAsync(42, default)).Data?.Id != id)
            throw new Exception("SQL lookup did not reload the saved configuration.");
        input.QuyScThangTruoc = 0m;
        input.QuyScThang = null;
        var edited = await service.SaveAsync(id, input, default);
        if (!edited.IsResults || edited.Data is not { QuyScThang: null, QuyScThangTruoc: 0m, Nam: 2026, Thang: 11 })
            throw new Exception("SQL did not preserve null money and derived month.");
        if (!(await service.ChangeStatusAsync(id, "FIXING", default)).IsResults) throw new Exception("FIXING failed");
        async Task<ActionResults<ServiceChargeDto>> CompleteAsync()
        {
            await using var transaction = new UnitOfWorks(db);
            return await Service(db, transaction, Context()).ChangeStatusAsync(id, "COMPLETE", default);
        }
        var completed = await Task.WhenAll(CompleteAsync(), CompleteAsync());
        if (completed.Any(result => !result.IsResults || result.Data?.TrangThai != "COMPLETE")
            || completed[0].Data!.UpdatedAt != completed[1].Data!.UpdatedAt)
            throw new Exception("Concurrent completion did not preserve a single audit timestamp.");
        if ((await service.SaveAsync(id, input, default)).IsResults) throw new Exception("Completed row was editable.");
        Console.WriteLine("PASS SQL Service Charge create, edit, decimal/null fields, audit and concurrent completion");
    }
}
