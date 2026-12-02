using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.MayChamCong;
using HrmsApi.Dto.MayChamCong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.MayChamCong;
using HrmsApi.Services.MayChamCong;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using C=HrmsApi.Constants.MayChamCongConstants;

public static class MayChamCongChecks
{
 public static async Task Run()
 {
  int passed=0,calls=0;void Check(bool ok,string name){if(!ok)throw new Exception(name);passed++;Console.WriteLine("PASS "+name);}
  ClaimsPrincipal Actor(string role)=>new(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim(ClaimTypes.Role,role)},"test"));
  var context=new HttpContextAccessor{HttpContext=new DefaultHttpContext{User=Actor("0")}};
  var repo=DispatchProxy.Create<IMayChamCongRepositories,LeaveStub>();var uow=new LeaveFakeUow();bool missing=false,fail=false;TaoMayChamCongDto? saved=null;DateTime? created=null;
  ((LeaveStub)(object)repo).Handler=(name,a)=> {
   calls++;Check(a.Contains(uow),"shared unit of work: "+name);if(fail)throw new Exception("PRIVATE_DATABASE_DETAIL");
   if(name=="TaoMayChamCongMoi"){saved=(TaoMayChamCongDto)a[0]!;created=(DateTime)a[1]!;}
   if(name=="CapNhatMayChamCong")saved=(CapNhatMayChamCongDto)a[0]!;
   return name switch {
    "GetAll"=>Task.FromResult(new List<MayChamCongDto>()),
    "GetDetails"=>Task.FromResult<MayChamCongDto?>(missing?null:new(){MaThietBi=1,LanDongBoCuoi=null,DiaDiem=null}),
    "TaoMayChamCongMoi"=>Task.FromResult<MayChamCongDto?>(new(){MaThietBi=1,CreatedAt=created!.Value,TenThietBi=saved!.TenThietBi}),
    "CapNhatMayChamCong"=>Task.FromResult<MayChamCongDto?>(missing?null:new(){MaThietBi=1}),
    "DisableMayChamCong"=>Task.FromResult<MayChamCongDto?>(missing?null:new(){MaThietBi=1,IsActive=false}),
    _=>throw new Exception(name)
   };
  };
  var service=new MayChamCongServices(repo,uow,context,NullLogger<MayChamCongServices>.Instance,new FixedPeriodTime());
  TaoMayChamCongDto Input()=>new(){TenThietBi=" Reader ",DiaDiem=" ",LoaiThietBi=" RonaldJack ",IsActive=true};
  Check((await service.GetAll()).Data is {Count:0},"empty device list succeeds");
  var detail=await service.GetDetails(1);Check(detail.IsResults && detail.Data!.LanDongBoCuoi==null && detail.Data.DiaDiem==null,"nullable schema fields preserved");
  Check((await service.TaoMayChamCongMoi(Input())).Data?.MaThietBi==1 && saved!.TenThietBi=="Reader" && saved.DiaDiem==null && saved.LoaiThietBi=="RonaldJack" && uow.Commits==1,"create validates and normalizes input");
  Check(created==new DateTime(2026,10,19,7,0,0),"creation clock comes from backend business timezone");
  var before=calls;var bad=Input();bad.TenThietBi=new string('x',C.NameMaxLength+1);Check(!(await service.TaoMayChamCongMoi(bad)).IsResults && calls==before,"invalid name rejected before SQL");
  bad=Input();bad.LoaiThietBi="\u00e9";Check(!(await service.TaoMayChamCongMoi(bad)).IsResults,"non-ASCII varchar model rejected without lossy conversion");
  bad=Input();bad.DiaDiem=new string('x',C.LocationMaxLength+1);Check(!(await service.TaoMayChamCongMoi(bad)).IsResults,"location length validated");
  Check(!(await service.GetDetails(0)).IsResults,"invalid ID rejected");
  Check((await service.CapNhatMayChamCong(new(){MaThietBi=1,TenThietBi=" Updated ",LoaiThietBi="RJ",IsActive=true})).IsResults && saved!.TenThietBi=="Updated","update existing device");
  missing=true;var rollback=uow.Rollbacks;var commits=uow.Commits;
  Check((await service.CapNhatMayChamCong(new(){MaThietBi=99,TenThietBi="Reader",LoaiThietBi="RJ"})).Message==C.NotFound && uow.Rollbacks==rollback+1 && uow.Commits==commits,"missing update rolls back");
  Check((await service.DisableMayChamCong(new(){MaThietBi=99})).Message==C.NotFound,"missing disable returns stable code");
  Check((await service.GetDetails(99)).Message==C.NotFound,"missing detail returns stable code");missing=false;
  Check((await service.DisableMayChamCong(new(){MaThietBi=1})).Data,"soft delete succeeds");
  fail=true;rollback=uow.Rollbacks;Check((await service.TaoMayChamCongMoi(Input())).Message==ErrorMessagesCode.Common.InternalError && uow.Rollbacks==rollback+1,"write failure rolls back and hides SQL details");fail=false;
  context.HttpContext.User=Actor("5");before=calls;Check((await service.GetAll()).Message==ErrorMessagesCode.Authorization.AccessDenied && calls==before,"service denies staff before repository");context.HttpContext.User=Actor("0");
  Check(!typeof(TaoMayChamCongDto).GetProperties().Any(p=>p.Name is "CreatedAt" or "LanDongBoCuoi" or "MaThietBi"),"client cannot set identity or synchronization audit on create");
  var db=DispatchProxy.Create<IDbHelper,LeaveStub>();
  ((LeaveStub)(object)db).Handler=(name,a)=> {
   var sql=(string)a[0]!;var parameters=(SqlParameter[])a[2]!;
   Check(name=="ExecuteSingleAsync" && sql.Contains("OUTPUT INSERTED.*"),"writes return actual saved row");
   Check(!sql.Contains("DELETE ") && !sql.Contains("@LanDongBoCuoi"),"CRUD preserves sync timestamp and raw history");
   if(sql.StartsWith("INSERT")) {
    Check(parameters.Single(p=>p.ParameterName=="@CreatedAt").Scale==C.TimestampScale && parameters.Single(p=>p.ParameterName=="@TenThietBi").Size==C.NameMaxLength,"insert binds schema types and lengths");
    Check(!parameters.Any(p=>p.ParameterName=="@MaThietBi"),"SQL identity not supplied by caller");
   }
   else {Check(parameters.Single(p=>p.ParameterName=="@MaThietBi").SqlDbType==System.Data.SqlDbType.Int,"device key matches SQL int");}
   if(sql.Contains("SET IsActive"))Check(parameters.Single(p=>p.ParameterName=="@IsActive").Value is false,"disable binds false bit");
   return Task.FromResult<MayChamCongDto?>(new(){MaThietBi=1});
  };
  var repository=new MayChamCongRepositories(db);await repository.TaoMayChamCongMoi(Input(),DateTime.Now,uow);
  await repository.CapNhatMayChamCong(new(){MaThietBi=1,TenThietBi="Reader",LoaiThietBi="RJ"},uow);await repository.DisableMayChamCong(1,uow);
  var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddSingleton<IMayChamCongServices>(service);
  services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<MayChamCongQueries>().AddTypeExtension<MayChamCongMutations>().AddAuthorization();
  await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
  var schema=executor.Schema.ToString();Check(new[]{"danhSachMayChamCong(","chiTietMayChamCong(","taoMayChamCongMoi(","capNhatMayChamCong(","disableMayChamCong("}.All(schema.Contains),"GraphQL CRUD schema registered");
  var document="mutation { taoMayChamCongMoi(input: {tenThietBi:\"Reader\",loaiThietBi:\"RJ\",isActive:true}) {isResults message data {maThietBi tenThietBi lanDongBoCuoi}} }";
  var admin=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(document).SetUser(Actor("0")).Build())).ExpectOperationResult();Check(admin.Errors is null or {Count:0},"authenticated GraphQL create executes");
  context.HttpContext.User=Actor("5");before=calls;
  var staff=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(document).SetUser(context.HttpContext.User).Build())).ExpectOperationResult();
  var staffBody=((HotChocolate.Text.Json.ResultDocument)staff.Data!.Value.Value!).Data.GetProperty("taoMayChamCongMoi");
  Check(!staffBody.GetProperty("isResults").GetBoolean() && staffBody.GetProperty("message").GetString()==ErrorMessagesCode.Authorization.AccessDenied && calls==before,"GraphQL service denies staff before repository");
  var anonymous=(await executor.ExecuteAsync(document)).ExpectOperationResult();Check(anonymous.Errors is {Count:>0},"GraphQL denies anonymous mutation");
  Console.WriteLine($"ALL {passed} MAY CHAM CONG CHECKS PASSED");
 }
}
