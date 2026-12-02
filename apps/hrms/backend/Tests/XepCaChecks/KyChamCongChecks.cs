using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.KyChamCong;
using HrmsApi.Dto.KyChamCong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.KyChamCong;
using HrmsApi.Repositories.DoiSoatCong;
using HrmsApi.Dto.DoiSoat;
using HrmsApi.Services.KyChamCong;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using K=HrmsApi.Constants.KyChamCongConstants;

public static class KyChamCongChecks
{
 public static async Task Run()
 {
  int passed=0,calls=0;void Check(bool ok,string label){if(!ok)throw new Exception(label);passed++;Console.WriteLine("PASS "+label);}
  var principal=new ClaimsPrincipal(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"tester")},"test"));
  var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=principal } };
  var repo=DispatchProxy.Create<IKyChamCongData,LeaveStub>();var uow=new LeaveFakeUow();
  KyChamCongDto? stored=null; bool duplicate=false,conflict=false,fail=false,boundaryError=false,boundarySuccess=true;int boundaryCalls=0,insertCalls=0;string? expected=null;
  KyChamCongDto Copy(KyChamCongDto row)=>System.Text.Json.JsonSerializer.Deserialize<KyChamCongDto>(System.Text.Json.JsonSerializer.Serialize(row))!;
  ((LeaveStub)(object)repo).Handler=(name,a)=> {
   calls++;if(fail)throw new Exception("PRIVATE_DATABASE_DETAIL");
   if(name is "EnsureMonthBoundariesAsync" or "ExistsAsync" or "InsertAsync" or "UpdateAsync" or "DeleteAsync")Check(a.Contains(uow),"shared write transaction");
   switch(name) {
    case "GetDetailAsync":return Task.FromResult(stored==null?null:Copy(stored));
    case "GetListAsync":return Task.FromResult(new List<KyChamCongDto>());
    case "ExistsAsync":return Task.FromResult(duplicate);
    case "EnsureMonthBoundariesAsync":boundaryCalls++;
     var boundaryStart=(DateTime)a[0]!;var boundaryEnd=(DateTime)a[1]!;
     Check(boundaryStart.Day==1 && boundaryEnd==boundaryStart.AddMonths(2),"procedure month range calculated in C#");if(boundaryError)throw new InvalidOperationException("PRIVATE_PROCEDURE_DETAIL");return Task.FromResult(boundarySuccess);
    case "InsertAsync":insertCalls++;Check(boundaryCalls>=insertCalls,"procedure before insert");stored=Copy((KyChamCongDto)a[0]!);stored.Id=42;return Task.FromResult<KyChamCongDto?>(Copy(stored));
    case "UpdateAsync":expected=(string)a[1]!;if(conflict)return Task.FromResult<KyChamCongDto?>(null);stored=Copy((KyChamCongDto)a[0]!);return Task.FromResult<KyChamCongDto?>(Copy(stored));
    case "DeleteAsync":if(conflict)return Task.FromResult(0);stored=null;return Task.FromResult(1);
    default:throw new Exception(name);
   }
  };
  var attendanceCheck=DispatchProxy.Create<IDoiSoatCongData,LeaveStub>();
  var readyToClose=false;
  ((LeaveStub)(object)attendanceCheck).Handler=(name,args)=> {
   Check(name==nameof(IDoiSoatCongData.VerifyAndSaveCloseCheckAsync) && args[0] is 42L
     && args[1] is "tester" && args[2]==uow,"close rechecks within its update transaction");
   return Task.FromResult(new KiemTraCongRunResult(readyToClose ? 1 : 0, "RULE_BLOCKS_CLOSE"));
  };
  var service=new KyChamCongServices(repo,uow,context,NullLogger<KyChamCongServices>.Instance,attendanceCheck,new FixedPeriodTime());
  KyChamCongInput Input()=>new(){Nam=2026,Thang=10,TuNgay=new(2026,9,21),DenNgay=new(2026,10,20),GhiChu=" Period "};
  boundaryError=true;var initialRollbacks=uow.Rollbacks;
  Check((await service.CreateAsync(Input())).Message==K.BoundaryMonthsFailed && insertCalls==0 && uow.Rollbacks==initialRollbacks+1 && uow.Commits==0,"procedure exception prevents insert and rolls back");
  boundaryError=false;boundarySuccess=false;
  Check((await service.CreateAsync(Input())).Message==K.BoundaryMonthsFailed && insertCalls==0 && uow.Commits==0,"procedure failure return prevents insert");
  boundarySuccess=true;
  var result=await service.CreateAsync(Input());
  Check(result.IsResults && stored!.MaKy=="2026-10" && stored.TrangThai==K.Open && stored.GhiChu=="Period" && stored.CreatedBy=="tester" && uow.Commits==1,"create open period and generated code");
  Check(stored!.CreatedAt==new DateTime(2026,10,19,7,0,0),"audit business timezone and second precision");
  var createdAt=stored.CreatedAt;
  Check((await service.UpdateAsync(42,Input())).IsResults && stored.CreatedAt==createdAt && expected==K.Open,"open update preserves creation audit");
  duplicate=true;var commits=uow.Commits;var rollbacks=uow.Rollbacks;
  Check((await service.CreateAsync(Input())).Message==K.Duplicate && uow.Commits==commits && uow.Rollbacks==rollbacks+1,"duplicate creation rolls back");duplicate=false;
  Check((await service.KhoaCongAsync(42)).Message==K.MustCloseFirst && stored.TrangThai==K.Open,"lock requires closed period");
  Check((await service.ChotCongAsync(42)).Message=="RULE_BLOCKS_CLOSE" && stored.TrangThai==K.Open,
      "direct close is blocked without changing period state");
  readyToClose=true;
  result=await service.ChotCongAsync(42);
  Check(result.IsResults && stored.TrangThai==K.Closed && stored.NgayChot.HasValue && stored.NguoiChot=="tester" && stored.NgayKhoa==null && expected==K.Open,"close open period");
  var closedAt=stored.NgayChot;
  Check((await service.ChotCongAsync(42)).Message==K.AlreadyClosed,"reject repeated close");
  Check((await service.UpdateAsync(42,Input())).Message==K.NotEditable,"closed period cannot be edited");
  Check((await service.DeleteAsync(42)).Message==K.NotEditable,"closed period cannot be deleted");
  result=await service.KhoaCongAsync(42);
  Check(result.IsResults && stored.TrangThai==K.Locked && stored.NgayKhoa.HasValue && stored.NguoiKhoa=="tester" && stored.NgayChot==closedAt && expected==K.Closed,"lock retains close audit");
  Check((await service.KhoaCongAsync(42)).Message==K.AlreadyLocked,"reject repeated lock");
  Check((await service.ChotCongAsync(42)).Message==K.AlreadyLocked,"locked period cannot close again");
  Check((await service.UpdateAsync(42,Input())).Message==K.NotEditable,"locked period cannot edit");
  Check((await service.DeleteAsync(42)).Message==K.NotEditable,"locked period cannot delete");
  stored.TrangThai=K.Open;conflict=true;rollbacks=uow.Rollbacks;commits=uow.Commits;
  Check((await service.ChotCongAsync(42)).Message==K.UpdateConflict && uow.Rollbacks==rollbacks+1 && uow.Commits==commits,"conditional update conflict rolls back");conflict=false;
  var before=calls;var bad=Input();bad.Thang=13;Check(!(await service.CreateAsync(bad)).IsResults && calls==before,"invalid month before SQL");
  bad=Input();bad.DenNgay=bad.TuNgay.AddDays(-1);Check((await service.CreateAsync(bad)).Message==K.InvalidDateRange,"invalid date range");
  Check(!(await service.UpdateAsync(0,Input())).IsResults,"invalid update ID");
  Check((await service.DeleteAsync(42)).Data && stored==null,"delete open period");
  Check((await service.GetDetailAsync(42)).Message==K.NotFound,"missing detail");
  Check((await service.ChotCongAsync(42)).Message==K.NotFound,"missing transition");
  Check((await service.GetListAsync(2026,10,null)).Data is {Count:0},"empty list succeeds");
  Check((await service.GetListAsync(null,null,"X")).Message==K.InvalidStatus,"invalid state filter");
  fail=true;Check((await service.GetDetailAsync(42)).Message==ErrorMessagesCode.Common.InternalError,"internal details hidden");fail=false;
  var november=Input();november.Thang=11;
  Check((await service.CreateAsync(november)).IsResults,"November period boundary setup succeeds across year end");
  var db=DispatchProxy.Create<IDbHelper,LeaveStub>();
  ((LeaveStub)(object)db).Handler=(name,a)=> {
   var sql=(string)a[0]!;var parameters=(SqlParameter[])a[2]!;
   Check(sql.Contains("OUTPUT INSERTED.*") && !sql.Contains("IF ") && !sql.Contains("THROW"),"SQL is CRUD only");
   Check(parameters.Single(p=>p.ParameterName=="@CreatedAt").Scale==0 && parameters.Single(p=>p.ParameterName=="@Thang").SqlDbType==System.Data.SqlDbType.TinyInt && parameters.Single(p=>p.ParameterName=="@CreatedBy").SqlDbType==System.Data.SqlDbType.VarChar,"typed schema parameters");
   return Task.FromResult<KyChamCongDto?>(new(){Id=42});
  };
  await new KyChamCongData(db).InsertAsync(new(){MaKy="2026-10",Nam=2026,Thang=10,CreatedAt=DateTime.Now},uow);
  int procedureReturn=0;
  ((LeaveStub)(object)db).Handler=(name,a)=> {
   var parameters=(SqlParameter[])a[2]!;
   Check(name=="ExecuteNonQueryAsync" && (string)a[0]! == K.BoundaryMonthsProcedure
    && (System.Data.CommandType)a[1]! == System.Data.CommandType.StoredProcedure,"ADO stored procedure command");
   Check((DateTime)parameters.Single(p=>p.ParameterName=="@TuThang").Value==new DateTime(2026,11,1)
    && (DateTime)parameters.Single(p=>p.ParameterName=="@DenThang").Value==new DateTime(2027,1,1)
    && parameters.Single(p=>p.ParameterName=="@TuThang").SqlDbType==System.Data.SqlDbType.Date,"ADO binds month range across year boundary");
   var output=parameters.Single(p=>p.Direction==System.Data.ParameterDirection.ReturnValue);output.Value=procedureReturn;
   return Task.FromResult(-1);
  };
  Check(await new KyChamCongData(db).EnsureMonthBoundariesAsync(new DateTime(2026,11,1),new DateTime(2027,1,1),uow),"procedure RETURN zero succeeds despite affected rows -1");
  procedureReturn=1;Check(!await new KyChamCongData(db).EnsureMonthBoundariesAsync(new DateTime(2026,11,1),new DateTime(2027,1,1),uow),"procedure nonzero RETURN fails");
  var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddSingleton<IKyChamCongServices>(service);
  services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<KyChamCongQueries>().AddTypeExtension<KyChamCongMutations>().AddAuthorization();
  await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
  var schema=executor.Schema.ToString();Check(new[]{"danhSachKyChamCong(","thongTinKyChamCong(","createKyChamCong(","updateKyChamCong(","deleteKyChamCong(","chotCong(","khoaCong("}.All(schema.Contains),"GraphQL endpoints exposed");
  var inputFields=typeof(KyChamCongInput).GetProperties().Select(p=>p.Name).ToArray();Check(!inputFields.Contains("TrangThai") && !inputFields.Contains("NguoiChot"),"client cannot set state or audit");
  var document="mutation { createKyChamCong(input: {nam:2026,thang:10,tuNgay:\"2026-09-21T00:00:00Z\",denNgay:\"2026-10-20T00:00:00Z\"}) {isResults message data {id maKy trangThai}} }";
  var request=OperationRequestBuilder.New().SetDocument(document).SetUser(principal).Build();var response=(await executor.ExecuteAsync(request)).ExpectOperationResult();
  Check(response.Errors is null or {Count:0},"authenticated create executes");
  var anonymous=(await executor.ExecuteAsync("mutation { chotCong(id:42) {isResults} }")).ExpectOperationResult();Check(anonymous.Errors is {Count:>0},"anonymous close denied");
  Console.WriteLine($"ALL {passed} KY CHAM CONG CHECKS PASSED");
 }
}
public sealed class FixedPeriodTime : TimeProvider
{
 public override DateTimeOffset GetUtcNow()=>new(2026,10,19,0,0,0,TimeSpan.Zero);
}
