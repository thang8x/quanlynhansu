using System.Reflection;
using System.Security.Claims;
using System.Text.Json;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.XepCa;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

if (args.Contains("--sql")) { await ApprovalSqlChecks.Run(); return; }
if (args.Contains("--shift-query")) { await LeaveShiftQueryChecks.Run(); return; }
int passed = 0;
void Check(bool ok, string name) { if (!ok) throw new Exception(name); passed++; Console.WriteLine("PASS " + name); }
ClaimsPrincipal User(string role = "0", string? department = "01", string? employee = "999999") => new(new ClaimsIdentity(
    new[] { new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, role) }
        .Concat(department == null ? [] : new[] { new Claim("MaBoPhan", department) })
        .Concat(employee == null ? [] : new[] { new Claim("MaNhanVien", employee) }), "test"));
var day = new DateTime(2026, 10, 30);
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = User() } };
var uow = new ApprovalUow();
var repo = DispatchProxy.Create<IXepCaData, ApprovalStub>();
var service = new XepCaServices(repo, NullLogger<XepCaServices>.Instance, uow, context,
    new ConfigurationBuilder().Build(), new ApprovalTime());
LeaveApprovalRequest? leave = null;
List<LeaveApprovalSchedule> schedules = [];
List<LeaveApprovalChange> changes = [];
bool overlaps = false, validType = true, fail = false, wrongCount = false;
int saves = 0, reads = 0;
object?[]? saveArgs = null;
((ApprovalStub)(object)repo).Handler = (method, a) =>
{
    if (!ReferenceEquals(a.Last(), uow)) throw new Exception("shared transaction missing: " + method);
    switch (method)
    {
        case "GetLeaveForApprovalAsync": reads++; return Task.FromResult(leave);
        case "LeaveTypeExistsAsync": return Task.FromResult(validType);
        case "HasApprovedLeaveOverlapAsync": return Task.FromResult(overlaps);
        case "GetLeaveApprovalSchedulesAsync": return Task.FromResult(schedules);
        case "SaveLeaveApprovalAsync":
            saves++; saveArgs = a;
            changes = JsonSerializer.Deserialize<List<LeaveApprovalChange>>((string)a[1]!)!;
            if (fail) throw new Exception("PRIVATE_DATABASE_DETAILS");
            return Task.FromResult<DuyetDonNghiPhepDto?>(new()
            {
                Id = leave!.Id, MaNhanVien = leave.MaNhanVien, TinhTrang = "A", NguoiDuyetDon = (string)a[2]!,
                NgayDuyet = (DateTime)a[4]!, SoPhanCongCapNhat = changes.Count(c => c.Id.HasValue),
                SoPhanCongTaoMoi = wrongCount ? -1 : changes.Count(c => !c.Id.HasValue)
            });
        default: throw new Exception(method);
    }
};
void Reset(DateTime from, DateTime to, params LeaveApprovalSchedule[] rows)
{
    leave = new() { Id = 42, MaNhanVien = "000001", MaBoPhan = "01", MaChucVu = "CV01",
        TuNgay = from, DenNgay = to, LoaiNghiPhep = "AL", TinhTrang = "N", EmployeeExists = true };
    schedules = rows.ToList(); changes = []; overlaps = fail = wrongCount = false; validType = true;
    context.HttpContext!.User = User();
}
LeaveApprovalSchedule Shift(DateTime date, double start = 6, double end = 12, long id = 1) => new()
{
    Id = id, NgayLamViec = date, MaCa = "M6", MaBoPhan = "01",
    ThoiGianBatDau = date.AddHours(start), ThoiGianKetThuc = date.AddHours(end),
    GioBatDau = TimeSpan.FromHours(start), GioKetThuc = TimeSpan.FromHours(end)
};
async Task Reject(string expected, string label)
{
    int beforeSaves = saves, beforeCommits = uow.Commits, beforeRollbacks = uow.Rollbacks;
    var result = await service.DuyetDonNghiPhepAsync(new() { Id = 42 });
    Check(!result.IsResults && result.Message == expected && saves == beforeSaves && uow.Commits == beforeCommits
        && uow.Rollbacks == beforeRollbacks + 1, label);
}
Reset(day.AddHours(6), day.AddHours(10), Shift(day));
var result = await service.DuyetDonNghiPhepAsync(new() { Id = 42 });
Check(result.IsResults && changes.Single().ThoiGianBatDau == day.AddHours(10)
    && changes[0].ThoiGianKetThuc == day.AddHours(12) && !changes[0].ToanCa, "06-10 leave keeps 10-12 working time");
Check(result.Data!.SoPhanCongCapNhat == 1 && result.Data.SoPhanCongTaoMoi == 0, "assigned-only approval returns update count");
Check((string)saveArgs![2]! == "999999" && (string)saveArgs[3]! == "tester"
    && result.Data!.NgayDuyet == new DateTime(2026, 10, 30, 10, 0, 0), "JWT approver and server Vietnam date recorded");
Check(changes[0].OriginalStart == day.AddHours(6) && changes[0].OriginalEnd == day.AddHours(12), "original timestamps carried for write conflict guard");
Reset(day.AddHours(10), day.AddHours(12), Shift(day));
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults && !changes[0].ToanCa
    && changes[0].ThoiGianBatDau == day.AddHours(6) && changes[0].ThoiGianKetThuc == day.AddHours(10), "10-12 leave keeps 06-10 without four-hour minimum");
foreach (var range in new[] { (day, day), (day.AddHours(6), day.AddHours(12)), (day, day.AddHours(23)) })
{
    Reset(range.Item1, range.Item2, Shift(day));
    Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults && changes[0].ToanCa
        && changes[0].ThoiGianBatDau == day && changes[0].ThoiGianKetThuc == day, "whole day/full shift clears both timestamps");
}
var first = new DateTime(2026, 11, 1); var last = first.AddDays(3);
Reset(first.AddHours(10), last.AddHours(10), Shift(first), Shift(first.AddDays(1), id: 2), Shift(first.AddDays(2), id: 3), Shift(last, id: 4));
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults && changes.Count == 4
    && !changes[0].ToanCa && changes[0].ThoiGianKetThuc == first.AddHours(10)
    && !changes[3].ToanCa && changes[3].ThoiGianBatDau == last.AddHours(10)
    && changes.Skip(1).Take(2).All(c => c.ToanCa && c.ThoiGianBatDau == c.NgayLamViec && c.ThoiGianKetThuc == c.NgayLamViec),
    "01-04 November adjusts boundary dates and clears interior dates");
Reset(first, last);
int beforeSaves = saves;
result = await service.DuyetDonNghiPhepAsync(new() { Id = 42 });
Check(result.IsResults && changes.Count == 4 && changes.All(c => c.Id == null && c.ToanCa
    && c.ThoiGianBatDau == c.NgayLamViec && c.ThoiGianKetThuc == c.NgayLamViec)
    && saves == beforeSaves + 1, "unscheduled leave creates one midnight row per inclusive date in one batch");
Reset(first.AddHours(10), last.AddHours(10), Shift(first), Shift(last, id: 4));
result = await service.DuyetDonNghiPhepAsync(new() { Id = 42 });
Check(result.IsResults && result.Data!.SoPhanCongCapNhat == 2 && result.Data.SoPhanCongTaoMoi == 2,
    "mixed days update and insert together");
Reset(day.AddHours(7), day.AddHours(10), Shift(day));
await Reject(NghiPhepConstants.LeaveSplitsShift, "middle-of-shift leave rejected without losing two working segments");
Reset(day.AddHours(12), day.AddHours(13), Shift(day));
await Reject(NghiPhepConstants.NoScheduleFound, "leave outside assigned shift does not clear working time");
var overnight = Shift(day, 22, 6); overnight.ThoiGianKetThuc = day.AddDays(1).AddHours(6); overnight.QuaNgay = true;
Reset(day.AddHours(23), day.AddDays(1).AddHours(6), overnight);
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults
    && changes[0].NgayLamViec == day && changes[0].ThoiGianKetThuc == day.AddHours(23), "overnight shift stays in its work-date partition");
var zero = Shift(day); zero.ThoiGianBatDau = zero.ThoiGianKetThuc = day;
Reset(day.AddHours(10), day.AddHours(12), zero);
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults
    && changes[0].ThoiGianBatDau == day.AddHours(6) && changes[0].ThoiGianKetThuc == day.AddHours(10), "zero snapshot uses CaLamViec times");
var rest = Shift(day, 0, 0); rest.MaCa = "DO000";
Reset(day, day, rest);
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults && changes[0].ToanCa, "existing DO000 updated without duplicate");
Reset(day, day.AddDays(365)); beforeSaves = saves;
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults && changes.Count == 366 && saves == beforeSaves + 1,
    "366-day leave uses one bulk write");
Reset(day, day); leave = null; await Reject(NghiPhepConstants.LeaveNotFound, "unknown request rejected");
foreach (string status in new[] { "A", "C", "X" })
{ Reset(day, day); leave!.TinhTrang = status; await Reject(NghiPhepConstants.LeaveNotPending, "only N can transition to A: " + status); }
Reset(day, day); leave!.EmployeeExists = false; await Reject(NghiPhepConstants.EmployeeNotFound, "unknown employee rejected");
Reset(day, day); leave!.LoaiNghiPhep = "TOOLONG"; await Reject(ErrorMessagesCode.XepCa.InvalidInput, "leave type respects char(2) schema");
Reset(day, day); validType = false; await Reject(NghiPhepConstants.LeaveTypeInvalid, "inactive leave type rejected");
Reset(day, day); overlaps = true; await Reject(NghiPhepConstants.LeaveOverlap, "overlapping approved request rejected");
Reset(day, day, Shift(day), Shift(day, id: 2)); await Reject(NghiPhepConstants.MultipleShiftsUnsupported, "duplicate work-date schedules rejected");
var alreadyLeave = Shift(day); alreadyLeave.MaLoaiNghiPhep = "AL";
Reset(day, day, alreadyLeave); await Reject(NghiPhepConstants.LeaveOverlap, "existing leave metadata protected");
foreach (var range in new[] { (day.AddHours(6), day.AddHours(6)), (day, day.AddDays(-1)), (day, day.AddDays(366)), (DateTime.MinValue, day), (day, DateTime.MaxValue) })
{ Reset(range.Item1, range.Item2); await Reject(NghiPhepConstants.InvalidDateRange, "invalid approval date range rejected"); }
Reset(day, day); context.HttpContext.User = User("4");
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults, "HOD approves saved own-department leave");
Reset(day, day); context.HttpContext.User = User("4", "02"); await Reject(NghiPhepConstants.AccessDenied, "HOD cannot approve other department");
var wrongDepartment = Shift(day); wrongDepartment.MaBoPhan = "02";
Reset(day, day, wrongDepartment); context.HttpContext.User = User("4"); await Reject(NghiPhepConstants.AccessDenied, "HOD cannot alter other-department schedule");
Reset(day, day); context.HttpContext.User = User("3");
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).IsResults, "HR approves leave");
foreach (var user in new[] { User("5"), User("4", null), User(employee: null), new ClaimsPrincipal() })
{
    Reset(day, day); context.HttpContext.User = user; int beforeReads = reads;
    Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).Message == NghiPhepConstants.AccessDenied && reads == beforeReads,
        "unauthorized caller rejected before database");
}
Reset(day, day);
foreach (var invalid in new DuyetDonNghiPhepInput?[] { null, new() { Id = 0 }, new() { Id = -1 } })
    Check((await service.DuyetDonNghiPhepAsync(invalid!)).Message == ErrorMessagesCode.XepCa.InvalidInput, "invalid input rejected");
Reset(day, day); fail = true;
int beforeRollbacks = uow.Rollbacks, beforeCommits = uow.Commits;
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).Message == ErrorMessagesCode.XepCa.InternalError
    && uow.Rollbacks == beforeRollbacks + 1 && uow.Commits == beforeCommits, "database error rolls back and hides private details");
Reset(day, day); wrongCount = true;
Check((await service.DuyetDonNghiPhepAsync(new() { Id = 42 })).Message == NghiPhepConstants.UpdateConflict, "row count mismatch cannot commit");
Reset(day, day);
var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization(); services.AddSingleton<IXepCaServices>(service);
services.AddGraphQLServer().AddMutationType<RootMutations>().AddQueryType<RootQueries>()
    .AddTypeExtension<XepCaMutations>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
Check(executor.Schema.ToString().Contains("duyetDonNghiPhep(")
    && !executor.Schema.ToString().Contains("maCaNgayChuaPhanCong:"), "GraphQL approval requires only request id");
const string document = "mutation { duyetDonNghiPhep(input: {id: 42}) { isResults message data { id maNhanVien tinhTrang nguoiDuyetDon ngayDuyet soPhanCongCapNhat soPhanCongTaoMoi } } }";
var request = OperationRequestBuilder.New().SetDocument(document).SetUser(context.HttpContext.User).Build();
var operation = (await executor.ExecuteAsync(request)).ExpectOperationResult();
Check(operation.Errors is null or { Count: 0 } && operation.Data != null, "authenticated GraphQL executes");
var body = ((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("duyetDonNghiPhep");
Check(body.GetProperty("isResults").GetBoolean() && body.GetProperty("data").GetProperty("soPhanCongTaoMoi").GetInt32() == 1,
    "GraphQL default input produces successful approval");
int priorReads = reads; operation = (await executor.ExecuteAsync(document)).ExpectOperationResult();
Check(operation.Errors is { Count: > 0 } && reads == priorReads, "anonymous GraphQL blocked");
Console.WriteLine($"ALL {passed} LEAVE APPROVAL CHECKS PASSED");

public class ApprovalStub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class ApprovalTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 10, 30, 3, 0, 0, TimeSpan.Zero);
}
public sealed class ApprovalUow : IUnitOfWorks
{
    public int Commits, Rollbacks;
    public SqlConnection? Connection => null;
    public SqlTransaction? Transaction => null;
    public Task BeginTransactionAsync() => Task.CompletedTask;
    public Task CommitAsync() { Commits++; return Task.CompletedTask; }
    public Task RollbackAsync() { Rollbacks++; return Task.CompletedTask; }
}
