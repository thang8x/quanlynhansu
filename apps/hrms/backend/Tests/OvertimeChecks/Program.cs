using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HotChocolate.Text.Json;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.Overtime;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Overtime;
using HrmsApi.Services.Overtime;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

var checks = 0;
var runSql = args.Contains("--sql", StringComparer.Ordinal);
const string server = @"Server=localhost\SQLEXPRESS;Database=master;Integrated Security=true;Encrypt=true;TrustServerCertificate=true;Pooling=false;Connect Timeout=5";
var database = "HrmsOvertimeFixture_" + Guid.NewGuid().ToString("N");
await using var master = new SqlConnection(server);
var cs = new SqlConnectionStringBuilder(server) { InitialCatalog = database }.ConnectionString;
if (runSql)
{
    await master.OpenAsync();
    await ExecuteSql(master, $"CREATE DATABASE [{database}];");
}

try
{
    var context = new HttpContextAccessor();
    var services = new ServiceCollection();
    services.AddLogging();
    services.AddAuthorization();
    services.AddSingleton<IHttpContextAccessor>(context);
    services.AddSingleton<IConfiguration>(new ConfigurationBuilder().AddInMemoryCollection(
        new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = cs,
            ["ConnectionStrings:AzureConnection"] = cs,
            ["XepCa:ActiveEmployeeStatus"] = "1"
        }).Build());
    services.AddSingleton<TimeProvider>(new FixtureTime());
    services.AddScoped<IDbHelper, DbHelper>();
    services.AddScoped<IUnitOfWorks, UnitOfWorks>();
    services.AddScoped<OvertimeData>();
    services.AddScoped<OvertimeService>();
    services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
        .AddTypeExtension<OvertimeQueries>().AddTypeExtension<OvertimeMutations>().AddAuthorization();
    await using var provider = services.BuildServiceProvider();
    var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
    var schema = executor.Schema.ToString();
    foreach (var name in new[] { "danhSachTangCa(", "chiTietTangCa(", "nguonBoSungTangCa(",
                 "taoNhapTangCaThongThuong(", "taoNhapTangCaTheoYeuCau(", "requestKey: UUID!", "tuNgay: LocalDateTime!" })
        Check(schema.Contains(name, StringComparison.Ordinal), $"GraphQL schema {name}");

    if (!runSql)
    {
        Console.WriteLine($"PASS {checks} schema checks. Use --sql for the isolated SQL fixture.");
        return;
    }

    await using var fixture = new SqlConnection(cs);
    await fixture.OpenAsync();
    await ExecuteSql(fixture, ReadSql("Fixture.sql"));
    await ExecuteSql(fixture, "ALTER TABLE dbo.NhanVienTangCa ALTER COLUMN ChamCongNgayId bigint NOT NULL;");
    try
    {
        await ExecuteSql(fixture, ReadSql("001_OvertimeAudit.sql"));
        throw new InvalidOperationException("Audit installation accepted the legacy required attendance link.");
    }
    catch (SqlException ex) when (ex.Number == 52602)
    {
        Check(await Scalar(fixture, "SELECT COUNT(*) FROM sys.tables WHERE name='NhanVienTangCaAudit'") == 0,
            "migration rejects required attendance linkage without changing the schema");
    }
    await ExecuteSql(fixture, "ALTER TABLE dbo.NhanVienTangCa ALTER COLUMN ChamCongNgayId bigint NULL;");
    await ExecuteSql(fixture, ReadSql("001_OvertimeAudit.sql"));
    await ExecuteSql(fixture, ReadSql("001_OvertimeAudit_Rollback.sql"));
    Check(await Scalar(fixture, "SELECT COUNT(*) FROM sys.tables WHERE name='NhanVienTangCaAudit'") == 0, "DDL rollback on empty audit");
    await ExecuteSql(fixture, ReadSql("001_OvertimeAudit.sql"));
    await ExecuteSql(fixture, ReadSql("001_OvertimeAudit.sql"));

    var employee = Principal("worker", "NV01", PermissionConstants.POLICY_STAFF);
    var other = Principal("worker2", "NV02", PermissionConstants.POLICY_STAFF);
    var hod = Principal("hod", "HOD01", PermissionConstants.POLICY_HOD);
    var hr = Principal("hr", "HR001", PermissionConstants.POLICY_HR_STAFF);

    async Task<ResultElement> Field(ClaimsPrincipal user, string document, string field)
    {
        context.HttpContext = new DefaultHttpContext { User = user, RequestServices = provider };
        try
        {
            var request = OperationRequestBuilder.New().SetDocument(document).SetUser(user).Build();
            var result = (await executor.ExecuteAsync(request)).ExpectOperationResult();
            if (result.Errors is { Count: > 0 })
                throw new InvalidOperationException(string.Join(", ", result.Errors.Select(e => e.Message)));
            return ((ResultDocument)result.Data!.Value.Value!).Data.GetProperty(field);
        }
        finally { context.HttpContext = null; }
    }

    Task<ResultElement> Draft(ClaimsPrincipal user, string field, string day, string start, string end,
        Guid key, long shift = 10, long period = 1, string employeeInput = "", string reason = "") =>
        Field(user, $$"""
            mutation {
              {{field}}(input: { kyChamCongId: {{period}}, phanCongCaId: {{shift}}, ngayLamViec: "{{day}}",
                tuNgay: "{{start}}", denNgay: "{{end}}", requestKey: "{{key}}" {{employeeInput}} {{reason}} }) {
                isResults message
                data { id loaiTangCa trangThai chamCongNgayId requestedByHod quaDem soPhutThucTe soPhutDuyet tyLeLuong }
              }
            }
            """, field);

    const string regular = "taoNhapTangCaThongThuong";
    const string hodRequest = "taoNhapTangCaTheoYeuCau";
    const string future = "2026-11-13";
    const string start = future + "T17:00:00";
    const string end = future + "T19:00:00";
    var key = Guid.NewGuid();
    var response = await Draft(employee, regular, future, start, end, key);
    var row = response.GetProperty("data");
    var regularId = row.GetProperty("id").GetInt64();
    Check(row.GetProperty("loaiTangCa").GetString() == "00" && row.GetProperty("trangThai").GetString() == "DRAFT"
        && IsNull(row, "chamCongNgayId") && IsNull(row, "soPhutThucTe") && IsNull(row, "tyLeLuong"),
        "00 future draft saves NULL attendance and derived values");
    var retry = await Draft(employee, regular, future, start, end, key);
    Check(retry.GetProperty("data").GetProperty("id").GetInt64() == regularId, "00 retry returns original draft");
    Check(Message(await Draft(employee, regular, future, start, end, key, reason: "lyDoTangCa: \"changed\""))
        == "OVERTIME_REQUEST_KEY_CONFLICT", "same key with different payload");
    Check(Message(await Draft(employee, regular, future, start, end, Guid.NewGuid()))
        == "OVERTIME_OVERLAP", "overlap with existing draft");
    Check(Message(await Draft(employee, regular, future, future + "T16:00:00", end, Guid.NewGuid()))
        == "OVERTIME_SHIFT_OVERLAP", "overlap with main shift");
    Check(Message(await Draft(employee, regular, future, start, end, Guid.NewGuid(), employeeInput: "maNhanVien: \"NV02\""))
        == "OVERTIME_FORBIDDEN", "00 cannot impersonate another employee");
    Check(Message(await Draft(hod, hodRequest, future, start, end, Guid.NewGuid(), 11, employeeInput: "maNhanVien: \"NV02\""))
        == "OVERTIME_FORBIDDEN", "02 HOD cannot create outside current department");
    var createdByHod = await Draft(hod, hodRequest, "2026-11-14", "2026-11-15T06:00:00",
        "2026-11-15T08:00:00", Guid.NewGuid(), employeeInput: "maNhanVien: \"NV01\"");
    row = createdByHod.GetProperty("data");
    Check(row.GetProperty("loaiTangCa").GetString() == "02" && row.GetProperty("requestedByHod").GetString() == "HOD01"
        && row.GetProperty("chamCongNgayId").GetInt64() == 20 && row.GetProperty("trangThai").GetString() == "DRAFT",
        "02 persists actual HOD and matches exact assignment date, period and employee");
    var overnight = await Draft(hod, hodRequest, "2026-11-14", "2026-11-14T21:00:00",
        "2026-11-14T22:00:00", Guid.NewGuid(), employeeInput: "maNhanVien: \"NV01\"");
    Check(overnight.GetProperty("isResults").GetBoolean(), "adjacent interval is valid");
    var crossMidnight = await Draft(employee, regular, future, future + "T23:00:00", "2026-11-14T02:00:00", Guid.NewGuid());
    Check(crossMidnight.GetProperty("data").GetProperty("quaDem").GetBoolean(), "00 derives cross-midnight flag");
    Check(Message(await Draft(employee, regular, "2026-12-01", "2026-12-01T17:00:00",
        "2026-12-01T18:00:00", Guid.NewGuid(), 13, 2)) == "PERIOD_LOCKED", "closed period rejects draft");
    Check(Message(await Draft(employee, regular, "2026-11-14", "2026-11-14T19:00:00",
        "2026-11-14T20:00:00", Guid.NewGuid(), period: 3)) == "PERIOD_LOCKED", "locked attendance rejects draft");
    Check(Message(await Field(other, $"{{ chiTietTangCa(id: {regularId}) {{ isResults message }} }}", "chiTietTangCa"))
        == "OVERTIME_NOT_FOUND", "detail hides records belonging to another employee");
    var page = await Field(hod, "{ danhSachTangCa(input:{maBoPhan:\"01\"}, pageSize:1) { data { hasNextPage items { id } } } }", "danhSachTangCa");
    Check(page.GetProperty("data").GetProperty("hasNextPage").GetBoolean(), "HOD scoped paging");

    const string source = "nguonBoSungTangCa";
    Task<ResultElement> Source(ClaimsPrincipal user, string input) => Field(user,
        $$"""{ nguonBoSungTangCa(input: { {{input}} }) { isResults message data { chamCongNgayId maKetQua } } }""", source);
    var sourceResult = await Source(employee, "kyChamCongId: 1, maNhanVien: \"NV01\", ngayChamCong: \"2026-11-14\"");
    Check(sourceResult.GetProperty("data").GetProperty("chamCongNgayId").GetInt64() == 20
        && SourceCode(sourceResult) == "RECONCILIATION_NOT_COMPLETED", "01 exact composite lookup and incomplete reconciliation gate");
    Check(Message(await Source(other, "chamCongNgayId: 20")) == "ATTENDANCE_NOT_FOUND", "01 scoped access");
    Check(SourceCode(await Source(hr, "chamCongNgayId: 21")) == "PERIOD_LOCKED", "01 locked attendance gate");
    await ExecuteSql(fixture, "INSERT dbo.DoiSoatCong VALUES (1,1,'02','DEPARTMENT','COMPLETED',SYSUTCDATETIME(),0);");
    Check(SourceCode(await Source(employee, "chamCongNgayId: 20")) == "RECONCILIATION_NOT_COMPLETED", "01 other department run does not qualify");
    Check(SourceCode(await Source(other, "chamCongNgayId: 22")) == "ATTENDANCE_INCOMPLETE", "01 missing scans block candidate");
    await ExecuteSql(fixture, "INSERT dbo.DoiSoatCong VALUES (2,1,'01','DEPARTMENT','COMPLETED',SYSUTCDATETIME(),0);");
    Check(SourceCode(await Source(employee, "chamCongNgayId: 20")) == "OVERTIME_ELIGIBILITY_UNAVAILABLE",
        "01 completed run alone does not authorize an interval");

    Check(await Scalar(fixture, """
        SELECT COUNT(*) FROM dbo.NhanVienTangCaAudit AS a JOIN dbo.NhanVienTangCa AS t ON t.Id=a.NhanVienTangCaId
        WHERE a.HanhDong='CREATE_DRAFT' AND a.TrangThaiSau='DRAFT' AND a.TrangThaiTruoc IS NULL
          AND a.Actor=t.CreatedBy AND a.Version=t.Version AND a.AtUtc IS NOT NULL
        """) == 4, "audit stores one event per successful draft including actor, state, version and time");
    await ExecuteSql(fixture, """
        CREATE TRIGGER dbo.OvertimeFixtureFailAudit ON dbo.NhanVienTangCaAudit AFTER INSERT AS
        THROW 52550, N'Fixture audit failure', 1;
        """);
    Check(!(await Draft(employee, regular, future, future + "T20:00:00", future + "T21:00:00", Guid.NewGuid()))
        .GetProperty("isResults").GetBoolean(), "audit write failure reaches error envelope");
    Check(await Scalar(fixture, "SELECT COUNT(*) FROM dbo.NhanVienTangCa") == 4
        && await Scalar(fixture, "SELECT COUNT(*) FROM dbo.NhanVienTangCaAudit") == 4
        && await Scalar(fixture, "SELECT COUNT(*) FROM dbo.BangChamCongNgay") == 3, "rollback leaves no partial draft or audit and preserves attendance");

    try
    {
        await ExecuteSql(fixture, ReadSql("001_OvertimeAudit_Rollback.sql"));
        throw new InvalidOperationException("Rollback unexpectedly removed populated audit.");
    }
    catch (SqlException ex) when (ex.Number == 52601)
    {
        Check(await Scalar(fixture, "SELECT COUNT(*) FROM dbo.NhanVienTangCaAudit") == 4, "DDL rollback protects populated audit");
    }

    await ExecuteSql(fixture, "DROP TRIGGER dbo.OvertimeFixtureFailAudit;");
    Task<ResultElement> Race() => Task.Run(() =>
        Draft(employee, regular, future, future + "T20:00:00", future + "T21:00:00", Guid.NewGuid()));
    var concurrent = await Task.WhenAll(Race(), Race());
    Check(concurrent.Count(result => result.GetProperty("isResults").GetBoolean()) == 1
        && concurrent.Count(result => Message(result) == "OVERTIME_OVERLAP") == 1
        && await Scalar(fixture, "SELECT COUNT(*) FROM dbo.NhanVienTangCaAudit") == 5,
        "concurrent overlapping drafts commit exactly one request and audit");

    Console.WriteLine($"PASS {checks} overtime checks.");
}
finally
{
    if (runSql)
        await ExecuteSql(master, $"DROP DATABASE [{database}];");
}

void Check(bool ok, string name)
{
    if (!ok) throw new InvalidOperationException(name);
    checks++;
    Console.WriteLine("PASS " + name);
}

static ClaimsPrincipal Principal(string actor, string employee, string role) => new(new ClaimsIdentity(
    [new Claim(ClaimTypes.NameIdentifier, actor), new Claim(AuthenticationConstants.EmployeeClaim, employee),
     new Claim(ClaimTypes.Role, role)], "Fixture"));

static string? Message(ResultElement element) => element.GetProperty("message").GetString();
static string? SourceCode(ResultElement element) => element.GetProperty("data").GetProperty("maKetQua").GetString();
static bool IsNull(ResultElement element, string property) => element.GetProperty(property).ValueKind.ToString() == "Null";

static string ReadSql(string suffix)
{
    var assembly = Assembly.GetExecutingAssembly();
    var name = assembly.GetManifestResourceNames().Single(resource => resource.EndsWith(suffix, StringComparison.Ordinal));
    using var reader = new StreamReader(assembly.GetManifestResourceStream(name)!);
    return reader.ReadToEnd();
}

static async Task ExecuteSql(SqlConnection connection, string sql)
{
    await using var command = new SqlCommand(sql, connection);
    await command.ExecuteNonQueryAsync();
}

static async Task<int> Scalar(SqlConnection connection, string sql)
{
    await using var command = new SqlCommand(sql, connection);
    return (int)(await command.ExecuteScalarAsync())!;
}

sealed class FixtureTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 11, 12, 5, 0, 0, TimeSpan.Zero);
}
