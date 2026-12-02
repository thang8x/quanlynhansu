using System.Data;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.BangChamCongNgay;
using HrmsApi.Controllers.TinhChamCong;
using HrmsApi.Dto.BangChamCongNgay;
using HrmsApi.Dto.TinhChamCong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BangChamCongNgay;
using HrmsApi.Repositories.TinhChamCong;
using HrmsApi.Services.BangChamCongNgay;
using HrmsApi.Services.TinhChamCong;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

void Check(bool ok, string label)
{
    if (!ok) throw new Exception(label);
    Console.WriteLine("PASS " + label);
}

ClaimsPrincipal User(string role) => new(new ClaimsIdentity([
    new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, role)], "test"));

var admin = User(PermissionConstants.POLICY_ADMIN);
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = admin } };
var db = DispatchProxy.Create<IDbHelper, Stub>();
string? procedure = null;
SqlParameter[]? parameters = null;
CancellationToken capturedToken = default;
var periodCount = 1;
var calls = 0;
var code = 0;
var message = "Đã tính công.";
var omitOutputs = false;
const long periodId = 9007199254740993;
((Stub)(object)db).Handler = (method, args) =>
{
    Check(method == "ExecuteReaderAsync", "reuse the cancellable database executor");
    var command = (string)args[0]!;
    if ((CommandType)args[2]! == CommandType.Text)
    {
        Check(command.Contains("dbo.KyChamCong"), "resolve legacy month/year from the period table");
        return ReadPeriodsAsync((Func<System.Data.Common.DbDataReader, Task<long>>)args[1]!);
    }

    calls++;
    procedure = command;
    parameters = (SqlParameter[])args[3]!;
    capturedToken = (CancellationToken)args[6]!;
    Check(args[4] is null && args[5] is null, "procedure owns its transactions");
    if (!omitOutputs)
    {
        P("@Result").Value = code;
        P("@Msg").Value = message;
    }
    return Task.FromResult(true);
};

async Task<long> ReadPeriodsAsync(Func<System.Data.Common.DbDataReader, Task<long>> map)
{
    var periods = new DataTable();
    periods.Columns.Add("Id", typeof(long));
    for (var index = 0; index < periodCount; index++) periods.Rows.Add(periodId + index);
    using var reader = periods.CreateDataReader();
    return await map(reader);
}

SqlParameter P(string name) => parameters!.Single(p => p.ParameterName == name);
var repository = new TinhChamCongData(db);
var service = new TinhChamCongServices(repository, context, NullLogger<TinhChamCongServices>.Instance);
using var cancellation = new CancellationTokenSource();
var day = new TinhChamCongNgayInput { KyChamCongId = periodId, NgayChamCong = new(2026, 10, 28, 15, 20, 0) };

var success = await service.TinhNgayAsync(day, cancellation.Token);
Check(success.IsResults && success.Data == new TinhChamCongResultDto(0, message) && success.Message == message, "publish SQL success and message");
Check(procedure == "dbo.usp_ChamCongNgay" && parameters!.Length == 4 && capturedToken == cancellation.Token, "day uses the new procedure and forwards cancellation");
Check(P("@KyChamCongId").SqlDbType == SqlDbType.BigInt && (long)P("@KyChamCongId").Value == periodId
    && P("@NgayChamCong").SqlDbType == SqlDbType.Date && (DateTime)P("@NgayChamCong").Value == day.NgayChamCong.Date,
    "day binds an exact bigint and a date without time");
Check(P("@Result").SqlDbType == SqlDbType.Int && P("@Result").Direction == ParameterDirection.Output
    && P("@Msg").SqlDbType == SqlDbType.NVarChar && P("@Msg").Size == 500 && P("@Msg").Direction == ParameterDirection.Output,
    "bind both SQL OUTPUT parameters");

code = -7;
message = "Failed on 2026-10-28: dữ liệu không hợp lệ";
var failure = await service.TinhHangLoatAsync(new() { KyChamCongId = periodId });
Check(procedure == "dbo.usp_ChamCongThang" && parameters!.Length == 3, "bulk runs the whole-period procedure");
Check(!failure.IsResults && failure.Data == new TinhChamCongResultDto(code, message) && failure.Message == message,
    "retain nonzero code and exact SQL message without a GraphQL exception");

code = 0;
await service.ChamCongThangAsync(new() { Thang = 10, Nam = 2026 });
Check(procedure == "dbo.usp_TongHopChamCongThang" && (long)P("@KyChamCongId").Value == periodId,
    "legacy month/year maps to the exact period ID and uses the summary procedure");
Check(P("@MaNhanVien").Value == DBNull.Value && parameters!.All(p => p.ParameterName != "@GiaTriDaDuyet"),
    "omitted employee includes the whole period and omitted approval uses the SQL default");
await service.ChamCongThangAsync(new() { KyChamCongId = periodId, MaNhanVien = " NV0001 ", GiaTriDaDuyet = " true " });
Check(P("@MaNhanVien").SqlDbType == SqlDbType.Char && P("@MaNhanVien").Size == 6
    && (string)P("@MaNhanVien").Value == "NV0001"
    && P("@GiaTriDaDuyet").SqlDbType == SqlDbType.NVarChar && P("@GiaTriDaDuyet").Size == 20
    && (string)P("@GiaTriDaDuyet").Value == "true"
    && P("@NguoiThucHien").Size == 20 && (string)P("@NguoiThucHien").Value == "tester",
    "bind scoped summary and the authenticated actor");
var before = calls;
Check(!(await service.ChamCongThangAsync(new() { KyChamCongId = periodId, MaNhanVien = " " })).IsResults
    && !(await service.ChamCongThangAsync(new() { KyChamCongId = periodId, GiaTriDaDuyet = new string('x', 21) })).IsResults
    && calls == before, "reject invalid summary filters before SQL");
periodCount = 2;
Check(!(await service.ChamCongThangAsync(new() { Thang = 10, Nam = 2026 })).IsResults && calls == before,
    "ambiguous month/year is rejected before calculating");
periodCount = 0;
Check(!(await service.ChamCongThangAsync(new() { Thang = 10, Nam = 2026 })).IsResults && calls == before,
    "missing month/year is rejected before calculating");

day.MaNhanVien = "NV0001";
Check(!(await service.TinhNgayAsync(day)).IsResults && calls == before, "legacy employee scope cannot widen the write");
day.MaNhanVien = null;
Check(!(await service.TinhHangLoatAsync(new() { KyChamCongId = periodId, MaBoPhan = "01" })).IsResults
    && !(await service.TinhHangLoatAsync(new() { KyChamCongId = periodId, PreviewOnly = true })).IsResults
    && calls == before, "department and preview are rejected before calculating");
context.HttpContext!.User = User(PermissionConstants.POLICY_STAFF);
Check((await service.TinhNgayAsync(day)).Message == TinhChamCongConstants.Forbidden && calls == before, "service preserves role checks");
context.HttpContext.User = admin;
using var cancelled = new CancellationTokenSource();
cancelled.Cancel();
Check((await service.TinhNgayAsync(day, cancelled.Token)).Message == ErrorMessagesCode.System.RequestTimeout && calls == before,
    "a cancelled request cannot start calculation");
omitOutputs = true;
Check((await service.TinhNgayAsync(day)).Message == ErrorMessagesCode.Common.InternalError, "missing SQL outputs cannot produce success");
omitOutputs = false;

// Exercise the same repository mapping used by the detail and update payloads.
var dailyDb = DispatchProxy.Create<IDbHelper, Stub>();
((Stub)(object)dailyDb).Handler = (_, args) =>
    ReadDailyAsync((Func<System.Data.Common.DbDataReader, Task<BangChamCongNgayDto?>>)args[1]!);

async Task<BangChamCongNgayDto?> ReadDailyAsync(Func<System.Data.Common.DbDataReader, Task<BangChamCongNgayDto?>> map)
{
    var table = new DataTable();
    table.Columns.Add("Id", typeof(long));
    table.Columns.Add("KyChamCongId", typeof(long));
    table.Columns.Add("NgayChamCong", typeof(DateTime));
    table.Columns.Add("BangPhanCaId", typeof(long));
    table.Columns.Add("MaNhanVien", typeof(string));
    table.Columns.Add("MaBoPhan", typeof(string));
    table.Columns.Add("MaChucVu", typeof(string));
    table.Rows.Add(1L, periodId, DBNull.Value, DBNull.Value, DBNull.Value, DBNull.Value, DBNull.Value);
    using var reader = table.CreateDataReader();
    return await map(reader);
}

var dailyRow = await new BangChamCongNgayData(dailyDb).GetDetailAsync(1, cancellation.Token);
Check(dailyRow is { Id: 1, KyChamCongId: periodId, NgayChamCong: null, BangPhanCaId: null,
    MaNhanVien: null, MaBoPhan: null, MaChucVu: null }, "daily mapper preserves all five nullable fields");

((Stub)(object)dailyDb).Handler = (_, args) =>
{
    var sql = (string)args[0]!;
    var parameters = (SqlParameter[])args[3]!;
    Check(sql.Contains("dbo.VwBangChamCongNgay") && sql.Contains("n.NgayChamCong >= @TuNgay")
        && sql.Contains("n.NgayChamCong <= @DenNgay") && sql.Contains("v.TrangThaiCong = @TrangThaiCong"),
        "daily report reads the view and filters the actual work date, including both boundaries");
    Check(parameters.Single(p => p.ParameterName == "@Offset").Value is 20L
        && parameters.Single(p => p.ParameterName == "@DenNgay").Value is DateTime end
        && end == new DateTime(2026, 11, 14),
        "daily report binds the date and the offset for the second page");
    return ReadDailyPageAsync((Func<System.Data.Common.DbDataReader, Task<ChamCongNgayViewPage>>)args[1]!);
};

async Task<ChamCongNgayViewPage> ReadDailyPageAsync(
    Func<System.Data.Common.DbDataReader, Task<ChamCongNgayViewPage>> map)
{
    var count = new DataTable();
    count.Columns.Add("TotalRecords", typeof(long));
    count.Rows.Add(21L);
    var items = new DataTable();
    items.Columns.Add("Id", typeof(long));
    items.Columns.Add("NgayChamCong", typeof(DateTime));
    items.Columns.Add("GioBatDau", typeof(TimeSpan));
    items.Columns.Add("BangPhanCaId", typeof(long));
    items.Columns.Add("ToanCa", typeof(bool));
    items.Columns.Add("MaLoaiNghiPhep", typeof(string));
    items.Columns.Add("LoaiHinhLamViec", typeof(string));
    items.Rows.Add(1L, new DateTime(2026, 11, 14), TimeSpan.FromHours(8), 9007199254740993L, false, "NP001", "C");
    using var reader = new DataTableReader([count, items]);
    return await map(reader);
}

var dailyPage = await new BangChamCongNgayData(dailyDb).GetViewPageAsync(
    new() { PageIndex = 2, DenNgay = new DateOnly(2026, 11, 14) }, "01", "NORMAL", cancellation.Token);
Check(dailyPage.TotalPages == 2 && dailyPage.TotalRecords == 21
    && dailyPage.Items.Single() is { BangPhanCaId: 9007199254740993L, ToanCa: false, MaLoaiNghiPhep: "NP001" } reportRow
    && reportRow.GioBatDauLocal == new TimeOnly(8, 0) && reportRow.LoaiHinhLamViec == "C",
    "daily report maps the SQL page and shift time");

var services = new ServiceCollection();
services.AddLogging().AddAuthorization();
services.AddSingleton<ITinhChamCongServices>(service);
// A service registration lets the schema discover the daily DTO without opening SQL.
services.AddScoped<BangChamCongNgayService>();
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
    .AddTypeExtension<TinhChamCongMutations>().AddTypeExtension<BangChamCongNgayQueries>()
    .AddTypeExtension<BangChamCongNgayMutations>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
Check(new[] { "chiTietBangChamCongNgay(", "danhSachBangChamCongNgay(", "danhSachChamCongNgay(", "updateBangChamCongNgay(",
    "ngayGioVaoThucTe: LocalDateTime", "soLanQuet: Int" }
    .All(executor.Schema.ToString().Contains), "daily queries, mutation and DTO map to the new schema");
var dailyType = executor.Schema.ToString().Split("type BangChamCongNgayDto {")[1].Split('}')[0];
var dailyFields = dailyType.Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
Check(new[] { "id: Long!", "kyChamCongId: Long!", "ngayChamCong: Date", "bangPhanCaId: Long",
    "maNhanVien: String", "maBoPhan: String", "maChucVu: String" }.All(dailyFields.Contains),
    "GraphQL exposes the five nullable columns and keeps the primary and period IDs required");

code = -7;
const string selection = "{ isResults message data { result msg } }";
var documents = new[]
{
    "mutation { tinhChamCongNgayTheoNhanVien(input: { kyChamCongId: 9007199254740993, ngayChamCong: \"2026-10-28\" }) " + selection + " }",
    "mutation { tinhChamCongHangLoat(input: { kyChamCongId: 9007199254740993 }) " + selection + " }",
    "mutation { chamCongThang(input: { kyChamCongId: 9007199254740993, maNhanVien: \"NV0001\", giaTriDaDuyet: \"true\" }) " + selection + " }"
};
foreach (var document in documents)
{
    var request = OperationRequestBuilder.New().SetDocument(document).SetUser(admin).Build();
    var response = (await executor.ExecuteAsync(request)).ExpectOperationResult();
    Check(response.Errors is null or { Count: 0 } && response.Data != null,
        "existing mutation name returns the SQL business failure as data: " + string.Join(", ", response.Errors?.Select(error => error.Message) ?? []));
}

public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
