using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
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

public static class LeaveHistoryChecks
{
 public static async Task Run()
 {
  var repo=DispatchProxy.Create<IXepCaData,LeaveStub>();
  var identity=new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim(ClaimTypes.Role,"4"),new Claim("MaBoPhan","01")},"test");
  var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=new ClaimsPrincipal(identity) } };
  var service=new XepCaServices(repo,NullLogger<XepCaServices>.Instance,new LeaveFakeUow(),context,new ConfigurationBuilder().Build());
  int passed=0,calls=0; object?[]? last=null; bool fail=false;
  void Check(bool ok,string label) { if(!ok)throw new Exception(label);passed++;Console.WriteLine("PASS "+label); }
  ((LeaveStub)(object)repo).Handler=(name,a)=> {
   Check(name=="GetLeaveHistoryAsync","history repository call");calls++;last=a;
   if(fail)throw new Exception("PRIVATE_DATABASE_ERROR");
   return Task.FromResult(new List<LeaveHistoryDto>());
  };
  var from=new DateTime(2026,9,1);var to=from.AddMonths(1);
  var result=await service.GetLeaveHistoryAsync(from,to,null,null);
  Check(result.IsResults && result.Data is { Count:0 } && (string?)last![2]=="01","HOD defaults to own department and empty list succeeds");
  var before=calls;
  result=await service.GetLeaveHistoryAsync(from,to,"02",null);
  Check(!result.IsResults && result.Message==NghiPhepConstants.AccessDenied && calls==before,"HOD cannot read another department");
  identity.RemoveClaim(identity.FindFirst(ClaimTypes.Role)!);identity.AddClaim(new(ClaimTypes.Role,"0"));
  await service.GetLeaveHistoryAsync(from,to,null,null);Check(last![2]==null,"admin can read all departments");
  await service.GetLeaveHistoryAsync(from,to,"02","000001");Check((string?)last![2]=="02" && (string?)last[3]=="000001","department and employee filters");
  before=calls;result=await service.GetLeaveHistoryAsync(to,from,null,null);
  Check(!result.IsResults && result.Message==NghiPhepConstants.InvalidDateRange && calls==before,"invalid dates do not query repository");
  result=await service.GetLeaveHistoryAsync(from,to,"TOOLONG",null);Check(!result.IsResults && calls==before,"invalid department rejected");
  identity.RemoveClaim(identity.FindFirst(ClaimTypes.Role)!);identity.AddClaim(new(ClaimTypes.Role,"5"));
  result=await service.GetLeaveHistoryAsync(from,to,null,null);Check(!result.IsResults && result.Message==NghiPhepConstants.AccessDenied && calls==before,"staff denied");
  identity.RemoveClaim(identity.FindFirst(ClaimTypes.Role)!);identity.AddClaim(new(ClaimTypes.Role,"3"));
  await service.GetLeaveHistoryAsync(DateTime.SpecifyKind(from,DateTimeKind.Utc),DateTime.SpecifyKind(to,DateTimeKind.Utc),null,null);
  Check((DateTime)last![0]! == from.AddHours(7),"UTC converted to business time");
  fail=true;result=await service.GetLeaveHistoryAsync(from,to,null,null);
  Check(!result.IsResults && result.Message==ErrorMessagesCode.XepCa.InternalError,"internal error details hidden");fail=false;
  var db=DispatchProxy.Create<IDbHelper,LeaveStub>();
  ((LeaveStub)(object)db).Handler=(name,a)=> {
   var sql=(string)a[0]!;var parameters=(SqlParameter[])a[2]!;
   Check(name=="ExecuteQueryAsync" && sql.Contains("p.TuNgay<@DenNgay AND p.DenNgay>@TuNgay") && sql.Contains("@MaBoPhan"),"embedded history SQL overlap and department predicates");
   Check(parameters.Single(p=>p.ParameterName=="@MaBoPhan").Size==2 && parameters.Single(p=>p.ParameterName=="@MaNhanVien").Size==6,"typed filter parameters");
   return Task.FromResult(new List<LeaveHistoryDto>());
  };
  await new XepCaData(db,new AdoNetExecute(db,new ConfigurationBuilder().Build())).GetLeaveHistoryAsync(from,to,"01","000001");
  var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddSingleton<IXepCaServices>(service);
  services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<XepCaQueries>().AddTypeExtension<XepCaMutations>().AddAuthorization();
  await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
  Check(executor.Schema.ToString().Contains("leaveHistory("),"GraphQL exposes leaveHistory");
  var request=OperationRequestBuilder.New().SetDocument("query { leaveHistory(tuNgay: \"2026-09-01T00:00:00+07:00\", denNgay: \"2026-10-01T00:00:00+07:00\", maBoPhan: \"01\") { isResults message data { id maNhanVien hoTen maBoPhan tenBoPhan tuNgay denNgay soNgayNghi tenLoaiNghi } } }").SetUser(context.HttpContext.User).Build();
  var response=(await executor.ExecuteAsync(request)).ExpectOperationResult();
  Check(response.Errors is null or {Count:0},"authenticated history query executes");
  Console.WriteLine($"ALL {passed} LEAVE HISTORY CHECKS PASSED");
 }
}
