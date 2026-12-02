using System.Data;
using System.Data.Common;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.KyLuong;
using HrmsApi.Dto.KyLuong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.KyLuong;
using HrmsApi.Services.KyLuong;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class KyLuongChecks
{
    public static async Task RunSqlAsync()
    {
        var connectionString = Environment.GetEnvironmentVariable("HRMS_PAYROLL_TEST_CONNECTION")
            ?? throw new Exception("Thiếu kết nối database thử nghiệm kỳ lương.");
        var builder = new SqlConnectionStringBuilder(connectionString);
        if (!builder.InitialCatalog.StartsWith("HRMS_KyLuong_Test_", StringComparison.Ordinal))
            throw new Exception("Chỉ cho chạy kiểm thử ghi trên database kỳ lương thử nghiệm.");
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = connectionString,
            ["ConnectionStrings:AzureConnection"] = connectionString
        }).Build();
        var db = new DbHelper(configuration);
        var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext
        {
            User = new ClaimsPrincipal(new ClaimsIdentity([
                new Claim(ClaimTypes.NameIdentifier, "payroll-test"), new Claim(ClaimTypes.Role, "0")], "test"))
        } };
        async Task<KyLuongDto?> CreateAsync()
        {
            await using var uow = new UnitOfWorks(db);
            var service = new KyLuongService(new KyLuongData(db), uow, context, NullLogger<KyLuongService>.Instance);
            return (await service.SaveAsync(null,
                new() { Nam = 2026, Thang = 11, KyChamCongId = 42, TienTe = "VND" }, default)).Data;
        }

        var concurrent = await Task.WhenAll(CreateAsync(), CreateAsync());
        var created = concurrent.Single(row => row is not null)!;
        if (concurrent.Count(row => row is not null) != 1) throw new Exception("Hai yêu cầu tạo trùng kỳ cùng thành công.");
        await using var updateUow = new UnitOfWorks(db);
        var updates = new KyLuongService(new KyLuongData(db), updateUow, context, NullLogger<KyLuongService>.Instance);
        var edit = await updates.SaveAsync(created.Id,
            new() { Nam = 2026, Thang = 11, KyChamCongId = 42, TienTe = "USD" }, default);
        if (edit.Data?.TienTe != "USD") throw new Exception(edit.Message);
        foreach (var status in new[] { "RUNNING", "LOCK", "ACCEPT", "COMPLETE" })
        {
            var next = await updates.ChangeStatusAsync(created.Id, status, default);
            if (!next.IsResults || next.Data?.TinhTrang != status) throw new Exception(next.Message);
        }
        var final = (await updates.GetAsync(created.Id, null, null, default)).Data!;
        if (final.NgayChotLuong is null || final.NgayDuyetLuong is null || final.NgayChuyenLuong is null
            || final.NguoiChotLuong != "payroll-test" || final.LanTinhLuongThu != 1)
            throw new Exception("Thiếu dữ liệu trạng thái hoặc audit khi đọc lại từ SQL.");
        if ((await updates.SaveAsync(created.Id,
            new() { Nam = 2026, Thang = 11, KyChamCongId = 42, TienTe = "VND" }, default)).IsResults)
            throw new Exception("Cho phép sửa kỳ lương hoàn tất.");
        Console.WriteLine("PASS SQL concurrent create, update, all transitions, audit dates and edit guard");
    }

    public static async Task Run(bool printSchema = false)
    {
        void Check(bool valid, string name)
        {
            if (!valid) throw new Exception(name);
            if (!printSchema) Console.WriteLine("PASS " + name);
        }
        var context = new HttpContextAccessor
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity([
                    new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, "0")], "test"))
            }
        };
        var db = DispatchProxy.Create<IDbHelper, PayrollDbStub>();
        var uow = new PayrollUow();
        KyLuongDto? saved = null;
        var periodExists = true;
        var writes = 0;
        ((PayrollDbStub)(object)db).Handle = (method, args) =>
        {
            Check(method == "ExecuteReaderAsync", "use cancellable reader");
            var sql = (string)args[0]!;
            var parameters = ((SqlParameter[])args[3]!).ToDictionary(p => p.ParameterName);
            if (sql.StartsWith("SELECT Id FROM dbo.KyChamCong"))
                return Task.FromResult(periodExists);
            if (sql.Contains("INSERT dbo.KyLuong") || sql.Contains("UPDATE dbo.KyLuong"))
            {
                writes++;
                Check(parameters["@Nam"].SqlDbType == SqlDbType.SmallInt
                    && parameters["@Thang"].SqlDbType == SqlDbType.TinyInt
                    && parameters["@KyChamCongId"].SqlDbType == SqlDbType.BigInt,
                    "bind exact SQL schema types");
                var table = new DataTable();
                foreach (var property in typeof(KyLuongDto).GetProperties())
                    table.Columns.Add(property.Name, Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType);
                var row = table.NewRow();
                foreach (var property in typeof(KyLuongDto).GetProperties()) row[property.Name] = parameters["@" + property.Name].Value;
                row["Id"] = 42L;
                table.Rows.Add(row);
                saved = table.CreateDataReader().MapToSingle<KyLuongDto>();
            }
            return MapAsync((Func<DbDataReader, Task<KyLuongDto?>>)args[1]!, saved);
        };
        var service = new KyLuongService(new KyLuongData(db), uow, context, NullLogger<KyLuongService>.Instance);
        var input = new KyLuongInput { Nam = 2026, Thang = 11, KyChamCongId = 9007199254740993, TienTe = " vnd " };
        Check((await service.GetAsync(null, 2026, 11, default)).Data is null, "lookup missing month is new mode");
        var created = await service.SaveAsync(null, input, default);
        Check(created.IsResults && created.Data is { TinhTrang: "TAO_MOI", LanTinhLuongThu: 0, TienTe: "VND", CreatedBy: "tester" },
            "create initial state and authenticated audit");
        var creationTime = created.Data!.CreatedAt;
        input.TienTe = "USD";
        Check((await service.SaveAsync(42, input, default)).Data is { TienTe: "USD" }, "update settings in new state");
        var before = writes;
        Check(!(await service.ChangeStatusAsync(42, "ACCEPT", default)).IsResults && writes == before,
            "cannot skip running and locked states");
        var running = await service.ChangeStatusAsync(42, "RUNNING", default);
        Check(running.Data is { LanTinhLuongThu: 1, TinhTrang: "RUNNING" }, "start records count and running state");
        before = writes;
        Check(!(await service.SaveAsync(42, input, default)).IsResults && writes == before, "cannot edit running period");
        await service.ChangeStatusAsync(42, "RUNNING", default);
        Check(writes == before && saved!.LanTinhLuongThu == 1, "repeat status is idempotent");
        Check((await service.ChangeStatusAsync(42, "LOCK", default)).Data is { NgayChotLuong: not null, NguoiChotLuong: "tester" },
            "closing records date and actor");
        Check((await service.ChangeStatusAsync(42, "ACCEPT", default)).Data is { NgayDuyetLuong: not null }, "approval records date");
        Check((await service.ChangeStatusAsync(42, "COMPLETE", default)).Data is { NgayChuyenLuong: not null }, "transfer records timestamp");
        Check(saved!.CreatedAt == creationTime, "transitions preserve creation audit");
        Check(!(await service.ChangeStatusAsync(42, "TAO_MOI", default)).IsResults, "cannot reopen completed payroll");
        saved = null;
        periodExists = false;
        before = writes;
        Check(!(await service.SaveAsync(null, input, default)).IsResults && writes == before, "reject missing attendance period before insert");

        var services = new ServiceCollection();
        services.AddLogging().AddAuthorization();
        services.AddSingleton(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
            .AddTypeExtension<KyLuongQueries>().AddTypeExtension<KyLuongMutations>().AddAuthorization();
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        if (printSchema) { Console.WriteLine(executor.Schema.ToString()); return; }
        foreach (var operation in new[] { "createKyLuong(", "updateKyLuong(", "updateTrangThaiKyLuong(",
                     "chotLuong(", "duyetLuong(", "chuyenLuong(", "thongTinKyLuong(" })
            Check(executor.Schema.ToString().Contains(operation), "GraphQL exposes " + operation);
        var response = (await executor.ExecuteAsync(OperationRequestBuilder.New()
            .SetDocument("{ thongTinKyLuong(nam: 2026, thang: 11) { isResults message data { id tinhTrang } } }")
            .SetUser(context.HttpContext!.User).Build())).ExpectOperationResult();
        Check(response.Errors is null or { Count: 0 }, "GraphQL accepts month lookup");
        var denied = (await executor.ExecuteAsync("mutation { chotLuong(id: 42) { isResults } }")).ExpectOperationResult();
        Check(denied.Errors is { Count: > 0 }, "anonymous payroll writes are denied");
    }

    private static async Task<KyLuongDto?> MapAsync(Func<DbDataReader, Task<KyLuongDto?>> map, KyLuongDto? saved)
    {
        var table = new DataTable();
        foreach (var property in typeof(KyLuongDto).GetProperties())
            table.Columns.Add(property.Name, Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType);
        if (saved is not null)
        {
            var row = table.NewRow();
            foreach (var property in typeof(KyLuongDto).GetProperties()) row[property.Name] = property.GetValue(saved) ?? DBNull.Value;
            table.Rows.Add(row);
        }
        using var reader = table.CreateDataReader();
        return await map(reader);
    }
}

public class PayrollDbStub : DispatchProxy
{
    public Func<string, object?[], object?> Handle { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handle(method!.Name, args ?? []);
}

public sealed class PayrollUow : IUnitOfWorks
{
    public SqlConnection? Connection => null;
    public SqlTransaction? Transaction => null;
    public Task BeginTransactionAsync() => Task.CompletedTask;
    public Task CommitAsync() => Task.CompletedTask;
    public Task RollbackAsync() => Task.CompletedTask;
}
