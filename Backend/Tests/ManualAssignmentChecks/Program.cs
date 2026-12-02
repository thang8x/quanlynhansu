using System.Reflection;
using System.Security.Claims;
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

if (args.Contains("--sql"))
{
    try { await ManualSqlChecks.Run(); }
    catch (Exception ex) { Console.Error.WriteLine(ex); Environment.ExitCode = 1; }
    return;
}
int passed = 0;
void Check(bool condition, string label) { if (!condition) throw new Exception(label); passed++; Console.WriteLine("PASS " + label); }
var principal = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, "0")], "test"));
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = principal } };
var uow = new ManualUow();
var repo = DispatchProxy.Create<IXepCaData, ManualStub>();
var service = new XepCaServices(repo, NullLogger<XepCaServices>.Instance, uow, context, new ConfigurationBuilder().Build(), new ManualTime());
int calls = 0;
IReadOnlyList<PhanCongCaManualInput>? savedInput = null;
DateTime savedTime = default;
bool fail = false, shortResult = false, wrongId = false, cancel = false, graphCall = false;
CancellationToken token = default;
((ManualStub)(object)repo).Handler = (name, a) =>
{
    Check(name == "SavePhanCongCaManualAsync" && ReferenceEquals(a[3], uow), "repository shares caller transaction");
    calls++; savedInput = (IReadOnlyList<PhanCongCaManualInput>)a[0]!; savedTime = (DateTime)a[2]!;
    Check((string)a[1]! == "tester" && (graphCall || (CancellationToken)a[4]! == token), "audit identity and cancellation propagated");
    if (fail) throw new Exception("PRIVATE_SQL_DETAILS");
    if (cancel) throw new OperationCanceledException(token);
    var rows = savedInput.Select((r, index) => new PhanCongCaManualRowDto
    {
        ViTri = index, Id = wrongId ? -1 : r.Id ?? 1000 + index, MaNhanVien = r.MaNhanVien,
        NgayLamViec = r.NgayLamViec.ToDateTime(TimeOnly.MinValue), MaCa = r.MaCa,
        ThaoTac = r.Id.HasValue ? "UPDATE" : "INSERT"
    }).ToList();
    if (shortResult) rows.RemoveAt(rows.Count - 1);
    return Task.FromResult(rows);
};
PhanCongCaManualInput Row(long? id = null, string employee = "000001", int day = 4) => new()
{
    Id = id, MaNhanVien = employee, NgayLamViec = new(2026, 11, day), MaCa = "M6", MaBoPhan = "01", MaChucVu = "CV01",
    ThoiGianBatDau = new(2026, 11, day, 6, 0, 0), ThoiGianKetThuc = new(2026, 11, day, 12, 0, 0)
};
var update = Row(42, day: 5); update.MaCa = " m6 "; update.MaBoPhan = " ";
var result = await service.SavePhanCongCaManualAsync([Row(), update]);
Check(result.IsResults && result.Data is { TongSo: 2, SoThemMoi: 1, SoCapNhat: 1 }
    && result.Data.DanhSach.Select(r => r.Id).SequenceEqual([1000L, 42L]), "mixed insert/update returns IDs in input order");
Check(savedInput![1].MaCa == "M6" && savedInput[1].MaBoPhan is null && update.MaCa == " m6 ", "normalizes codes without mutating frontend input");
Check(uow.Commits == 1 && uow.Rollbacks == 0 && savedTime == new DateTime(2026, 11, 4, 10, 0, 0), "one atomic commit and UTC+7 audit time");
async Task Reject(List<PhanCongCaManualInput> rows, string message, string label)
{
    int beforeCalls = calls, beforeBegins = uow.Begins;
    var rejected = await service.SavePhanCongCaManualAsync(rows);
    Check(!rejected.IsResults && rejected.Message == message && calls == beforeCalls && uow.Begins == beforeBegins, label);
}
await Reject([], ErrorMessagesCode.XepCa.InvalidInput, "empty list rejected before transaction");
await Reject(null!, ErrorMessagesCode.XepCa.InvalidInput, "null list rejected");
await Reject([null!], ErrorMessagesCode.XepCa.InvalidInput, "null row rejected");
await Reject(Enumerable.Range(0, ManualAssignmentConstants.MaxRows + 1).Select(i => Row()).ToList(), ErrorMessagesCode.XepCa.InvalidInput, "row limit enforced before allocation/write");
await Reject([Row(0)], ErrorMessagesCode.XepCa.InvalidInput, "zero id is invalid rather than insert");
await Reject([Row(-1)], ErrorMessagesCode.XepCa.InvalidInput, "negative id rejected");
await Reject([Row(42), Row(42, day: 5)], ErrorMessagesCode.XepCa.InvalidInput, "duplicate update ID rejected");
await Reject([Row(), Row()], ErrorMessagesCode.XepCa.Duplicate, "duplicate employee/date rejected");
foreach (var code in new[] { "", "0000001", "NVé", "NV 001" })
{
    var row = Row(); row.MaNhanVien = code;
    await Reject([row], ErrorMessagesCode.XepCa.InvalidInput, "invalid employee code " + code);
}
var badShift = Row(); badShift.MaCa = "ABCDEF";
await Reject([badShift], ErrorMessagesCode.XepCa.InvalidInput, "oversized shift rejected without truncation");
var badTime = Row(); badTime.ThoiGianKetThuc = badTime.ThoiGianBatDau.AddMinutes(-1);
await Reject([badTime], ErrorMessagesCode.XepCa.InvalidInput, "reversed timestamps rejected");
var badDay = Row(); badDay.NgayLamViec = new(2026, 11, 5);
await Reject([badDay], ErrorMessagesCode.XepCa.InvalidInput, "working date must match start date");
var sqlDate = Row(); sqlDate.ThoiGianBatDau = new(1000, 1, 1); sqlDate.NgayLamViec = new(1000, 1, 1);
await Reject([sqlDate], ErrorMessagesCode.XepCa.InvalidInput, "SQL datetime lower bound validated");
var precision = Row(); precision.ThoiGianBatDau = precision.ThoiGianBatDau.AddMilliseconds(1);
await Reject([precision], ErrorMessagesCode.XepCa.InvalidInput, "subsecond precision rejected rather than rounded silently");
var night = Row(); night.ThoiGianBatDau = new(2026, 11, 4, 22, 0, 0); night.ThoiGianKetThuc = new(2026, 11, 5, 6, 0, 0);
Check((await service.SavePhanCongCaManualAsync([night])).IsResults, "overnight timestamps accepted unchanged");
var off = Row(); off.ThoiGianBatDau = off.ThoiGianKetThuc = new(2026, 11, 4);
Check((await service.SavePhanCongCaManualAsync([off])).IsResults, "zero-length off schedule accepted");
context.HttpContext!.User = new(new ClaimsIdentity());
await Reject([Row()], ErrorMessagesCode.XepCa.Forbidden, "anonymous service call rejected");
context.HttpContext.User = principal;
int beforeRollbacks = uow.Rollbacks, beforeCommits = uow.Commits;
shortResult = true;
Check(!(await service.SavePhanCongCaManualAsync([Row()])).IsResults && uow.Rollbacks == beforeRollbacks + 1 && uow.Commits == beforeCommits, "partial write result rolls back");
shortResult = false; wrongId = true;
Check((await service.SavePhanCongCaManualAsync([Row()])).Message == ManualAssignmentConstants.SaveFailed, "invalid result IDs cannot commit");
wrongId = false; fail = true;
Check((await service.SavePhanCongCaManualAsync([Row()])).Message == ErrorMessagesCode.XepCa.InternalError, "private database exception hidden");
fail = false;
using var cts = new CancellationTokenSource(); cts.Cancel(); token = cts.Token;
int before = calls;
try { await service.SavePhanCongCaManualAsync([Row()], token); throw new Exception("cancellation ignored"); }
catch (OperationCanceledException) { Check(calls == before, "pre-cancelled request performs no writes"); }
token = default; cancel = true; beforeRollbacks = uow.Rollbacks;
try { await service.SavePhanCongCaManualAsync([Row()]); throw new Exception("cancellation swallowed"); }
catch (OperationCanceledException) { Check(uow.Rollbacks == beforeRollbacks + 1, "cancellation during write rolls back and propagates"); }
cancel = false;
graphCall = true;
var services = new ServiceCollection(); services.AddLogging(); services.AddAuthorization(); services.AddSingleton<IXepCaServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<XepCaMutations>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
Check(schema.Contains("phanCongCaManual(") && schema.Contains("danhSach: [PhanCongCaManualInput!]!") && !schema.Contains("cancellationToken:"), "GraphQL exposes array and injects cancellation token");
const string document = """
mutation {
  phanCongCaManual(danhSach: [
    { id: null, ngayLamViec: "2026-11-04", maNhanVien: "000001", maCa: "M6", maBoPhan: "01", maChucVu: "CV01", thoiGianBatDau: "2026-11-04T06:00:00Z", thoiGianKetThuc: "2026-11-04T12:00:00Z" },
    { id: 42, ngayLamViec: "2026-11-05", maNhanVien: "000001", maCa: "M6", thoiGianBatDau: "2026-11-05T06:00:00Z", thoiGianKetThuc: "2026-11-05T12:00:00Z" }
  ]) { isResults message data { tongSo soThemMoi soCapNhat danhSach { viTri id ngayLamViec maNhanVien maCa thaoTac } } }
}
""";
var request = OperationRequestBuilder.New().SetDocument(document).SetUser(principal).Build();
var operation = (await executor.ExecuteAsync(request)).ExpectOperationResult();
Check(operation.Errors is null or { Count: 0 }, "authenticated GraphQL mixed mutation executes: " + string.Join("; ", operation.Errors?.Select(e => e.Message) ?? []));
var body = ((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("phanCongCaManual");
Check(body.GetProperty("isResults").GetBoolean() && body.GetProperty("data").GetProperty("soCapNhat").GetInt32() == 1, "GraphQL mixed mutation returns counts");
before = calls;
Check((await executor.ExecuteAsync(document)).ExpectOperationResult().Errors is { Count: > 0 } && calls == before, "anonymous GraphQL blocked before repository");
Directory.CreateDirectory("bin/ManualAssignmentVerify");
File.WriteAllText("bin/ManualAssignmentVerify/manual-schema.graphql", schema);
Console.WriteLine($"ALL {passed} MANUAL ASSIGNMENT CHECKS PASSED");

public class ManualStub : DispatchProxy
{
    public Func<string, object?[], object?> Handler = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}
public sealed class ManualUow : IUnitOfWorks
{
    public int Begins, Commits, Rollbacks;
    public SqlConnection? Connection => null;
    public SqlTransaction? Transaction => null;
    public Task BeginTransactionAsync() { Begins++; return Task.CompletedTask; }
    public Task CommitAsync() { Commits++; return Task.CompletedTask; }
    public Task RollbackAsync() { Rollbacks++; return Task.CompletedTask; }
}
public sealed class ManualTime : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => new(2026, 11, 4, 3, 0, 0, TimeSpan.Zero);
}
