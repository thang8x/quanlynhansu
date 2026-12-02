using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using HrmsApi.Common;
using HrmsApi.Repositories;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;

if(args.Contains("--notifications")){try{await NotificationChecks.Run();}catch(Exception ex){Console.Error.WriteLine(ex);Environment.ExitCode=1;}return;}
if(args.Contains("--notification-sql")){try{await NotificationSqlChecks.Run();}catch(Exception ex){Console.Error.WriteLine(ex);Environment.ExitCode=1;}return;}

static void Check(bool ok, string label) { if (!ok) throw new Exception(label); Console.WriteLine("PASS " + label); }
var uow = new FakeUow();
Check(await uow.TransactionAsync(() => Task.FromResult(false)) == false && uow.Commits == 1 && uow.Rollbacks == 0, "plain false is data and commits");
uow = new();
var failure = await uow.InTransactionAsync(() => Task.FromResult(Failure<int>("REJECTED")));
Check(!failure.IsResults && uow.Commits == 0 && uow.Rollbacks == 1, "early business rejection rolls back");
uow = new();
await uow.InTransactionAsync(() => Task.FromResult(Success(42)));
Check(uow.Commits == 1 && uow.Rollbacks == 0, "successful result commits once");
var original = new InvalidOperationException("original");
uow = new() { RollbackError = true };
try { await uow.TransactionAsync<int>(() => throw original); throw new Exception("exception expected"); }
catch (InvalidOperationException ex) { Check(ReferenceEquals(ex, original) && uow.Rollbacks == 1, "rollback error preserves original exception"); }
uow = new() { BeginError = true };
bool ran = false;
try { await uow.TransactionAsync(() => { ran = true; return Task.FromResult(1); }); throw new Exception("exception expected"); }
catch (InvalidOperationException) { Check(!ran && uow.Commits == 0 && uow.Rollbacks == 0, "failed begin never rolls back another transaction"); }
uow = new() { CommitError = true };
try { await uow.TransactionAsync(() => Task.FromResult(1)); throw new Exception("exception expected"); }
catch (InvalidOperationException) { Check(uow.Commits == 1 && uow.Rollbacks == 1, "commit failure rolls back"); }
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
context.HttpContext.User = new(new ClaimsIdentity([new Claim("sub", "subject")], "test"));
Check(context.CurrentUserName() == "subject", "audit falls back to sub");
context.HttpContext.User = new(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "primary"), new Claim("sub", "fallback")], "test"));
Check(context.CurrentUserName() == "primary", "audit keeps NameIdentifier precedence");
context.HttpContext.User = new(new ClaimsIdentity([new Claim("sub", new string('x', 21))], "test"));
Check(context.CurrentUserName() == null && context.CurrentUserName(50)?.Length == 21, "module audit limits are preserved");
context.HttpContext.User = new(new ClaimsIdentity([new Claim("sub", "subject")]));
Check(context.CurrentUserName() == null, "unauthenticated principal rejected");
try { context.RequireCurrentUserName("CUSTOM_CODE"); throw new Exception("expected"); }
catch (BusinessException ex) { Check(ex.Message == "CUSTOM_CODE", "required audit retains module error code"); }
var errors = new List<ValidationResult>();
Check(!ServiceValidation.Annotations(null) && !ServiceValidation.TryAnnotations(new Input(), errors) && errors.Single().MemberNames.Contains("Name"), "annotations expose validation fields");
Check(ServiceValidation.Annotations(new Input { Name = "valid" }), "valid annotations accepted");
Check(!ServiceValidation.ValidCode("Đ", 2) && !ServiceValidation.ValidCode("A B", 3) && ServiceValidation.ValidCode("AB", 2), "SQL char validation avoids lossy values");
public class Input { [Required] public string? Name { get; set; } }
public class FakeUow : IUnitOfWorks
{
    public int Commits, Rollbacks;
    public bool BeginError, CommitError, RollbackError;
    public SqlConnection? Connection => null;
    public SqlTransaction? Transaction => null;
    public Task BeginTransactionAsync() => BeginError ? throw new InvalidOperationException("begin") : Task.CompletedTask;
    public Task CommitAsync() { Commits++; return CommitError ? throw new InvalidOperationException("commit") : Task.CompletedTask; }
    public Task RollbackAsync() { Rollbacks++; return RollbackError ? throw new InvalidOperationException("rollback") : Task.CompletedTask; }
}

