using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.DongBoChamCong;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

public static class AttendanceApiChecks
{
 public static async Task Run()
 {
  int passed=0,dbCalls=0;void Check(bool ok,string label){if(!ok)throw new Exception(label);passed++;Console.WriteLine("PASS "+label);}
  var db=DispatchProxy.Create<IDbHelper,LeaveStub>();((LeaveStub)(object)db).Handler=(name,a)=>{dbCalls++;if(name=="CreateConnectionAsync")return Task.FromException<Microsoft.Data.SqlClient.SqlConnection>(new BusinessException(AttendanceSyncConstants.SchemaRequired));throw new Exception("Unexpected SQL operation in connector test");};
  var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddHttpContextAccessor();
  services.AddSingleton<IDbHelper>(db);services.AddSingleton<IConfiguration>(new ConfigurationBuilder().Build());
  services.AddSingleton<IOptions<AttendanceImportOptions>>(Options.Create(new AttendanceImportOptions()));
  services.AddSingleton<AttendanceSyncRepository>();services.AddSingleton<AttendanceMappingResolver>();services.AddSingleton<AttendanceNormalizer>();services.AddSingleton<AttendanceSyncService>();
  services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<DongBoChamCongQueries>().AddTypeExtension<DongBoChamCongMutations>().AddAuthorization();
  await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
  var schema=executor.Schema.ToString();
  Check(new[]{"dotDongBoChamCong(","danhSachDotDongBoChamCong(","loiDongBoChamCong(","batDauDongBoMayChamCong(","ghiNhanMayChamCongTheoLo("}.All(schema.Contains),"attendance GraphQL schema exposes audit and frontend row entry point");
  Check(!schema.Contains("profileJson"),"internal profile snapshot hidden from GraphQL");
  ClaimsPrincipal Actor(string role)=>new(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim(ClaimTypes.Role,role)},"test"));
  var query="query { danhSachDotDongBoChamCong { isResults message data { id trangThai } } }";
  var admin=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(query).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(admin.Errors is null or {Count:0},"admin audit query executes");
  try { await provider.GetRequiredService<AttendanceSyncService>().GetAsync(1,CancellationToken.None);throw new Exception("disabled persistence accepted"); }
  catch(BusinessException ex){Check(ex.Message==AttendanceSyncConstants.SchemaRequired && dbCalls==0,"persistence disabled fails closed without touching database");}
  var hr=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(query).SetUser(Actor("3")).Build())).ExpectOperationResult();Check(hr.Errors is null or {Count:0},"HR may access audit query");
  var staff=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(query).SetUser(Actor("5")).Build())).ExpectOperationResult();Check(staff.Errors is {Count:>0},"staff cannot access audit data");
  var anonymous=(await executor.ExecuteAsync(query)).ExpectOperationResult();Check(anonymous.Errors is {Count:>0},"anonymous attendance audit denied");
  provider.GetRequiredService<IHttpContextAccessor>().HttpContext=new DefaultHttpContext { User=Actor("0") };
  var mutation="""mutation { batDauDongBoMayChamCong(rows:[{line:1,machineNo:1,user:"000012",time:"01/10/2026 05:48:00",eventType:1}]) { isResults message } }""";
  var result=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(mutation).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(result.Errors is null or {Count:0},"row mutation accepts frontend payload without SDK arguments");
  string? Message(OperationResult operation)=>((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("batDauDongBoMayChamCong").GetProperty("message").GetString();
  Check(Message(result)==AttendanceSyncConstants.SchemaRequired,"frontend payload reaches database persistence gate");
  Check(AttendanceSyncConstants.RawSource=="M","machine imports use the confirmed M source code");
  var batchMutation="""mutation { ghiNhanMayChamCongTheoLo(rows:[{line:1,machineNo:1,user:"000012",time:"01/10/2026 05:48:00",eventType:1}]) { isResults message } }""";
  var batchResult=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(batchMutation).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(batchResult.Errors is null or {Count:0},"bounded batch GraphQL mutation accepts frontend rows");
  string? BatchMessage(OperationResult operation)=>((HotChocolate.Text.Json.ResultDocument)operation.Data!.Value.Value!).Data.GetProperty("ghiNhanMayChamCongTheoLo").GetProperty("message").GetString();
  Check(BatchMessage(batchResult)==AttendanceSyncConstants.SchemaRequired,"bounded batch uses the existing persistence gate");
  var oversizedRows=string.Join(",",Enumerable.Range(1,2001).Select(i=>$"{{line:{i},machineNo:1,user:\"000012\",time:\"01/10/2026 05:48:00\",eventType:1}}"));
  var oversizedBatch=$"mutation {{ ghiNhanMayChamCongTheoLo(rows:[{oversizedRows}]) {{ isResults message }} }}";
  var callsBeforeLimit=dbCalls;
  var oversizedResult=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(oversizedBatch).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(oversizedResult.Errors is null or {Count:0} && BatchMessage(oversizedResult)==AttendanceSyncConstants.RowInvalid && dbCalls==callsBeforeLimit,"batch limit rejects oversized input before opening SQL connection");
  var stringMutation=mutation.Replace("eventType:1","eventType:\"I\"");
  var stringResult=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(stringMutation).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(stringResult.Errors is null or {Count:0} && Message(stringResult)==AttendanceSyncConstants.SchemaRequired,"string event type reaches persistence gate");
  var manyRows=string.Join(",",Enumerable.Range(1,3000).Select(i=>$"{{line:{i},machineNo:1,user:\"000012\",time:\"01/10/2026 05:48:00\",eventType:1}}"));
  var bulkMutation="mutation { batDauDongBoMayChamCong(rows:["+manyRows+"]) { isResults message } }";
  var bulkResult=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(bulkMutation).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(bulkResult.Errors is null or {Count:0} && Message(bulkResult)==AttendanceSyncConstants.SchemaRequired,"3000-row GraphQL array reaches persistence gate");
  var denied=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(mutation).SetUser(Actor("5")).Build())).ExpectOperationResult();
  Check(denied.Errors is {Count:>0},"staff cannot import frontend rows");
  var empty="mutation { batDauDongBoMayChamCong(rows:[]) { isResults message } }";
  var emptyResult=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(empty).SetUser(Actor("0")).Build())).ExpectOperationResult();
  Check(emptyResult.Errors is null or {Count:0},"invalid input returns business envelope");
  Check(Message(emptyResult)==AttendanceSyncConstants.RowInvalid,"empty frontend list rejected before persistence");
  var insert=LoadQuery.SqlLoadQuery("HrmsApi.Sql.DongBoChamCong.Attendance_InsertRaw.sql");
  Check(insert.Contains("@Time") && insert.Contains("@Source") && !insert.Contains("MERGE") && !insert.Contains("CASE"),"raw SQL is parameterized CRUD without normalization");
  var key=LoadQuery.SqlLoadQuery("HrmsApi.Sql.DongBoChamCong.Attendance_Dedupe.sql");Check(key.Contains("UPDLOCK,HOLDLOCK"),"dedupe key claim read retains transaction locks");
  Check(dbCalls>0,"row mutation reaches SQL connector directly without auxiliary schema gate");
  Console.WriteLine($"ALL {passed} ATTENDANCE API CHECKS PASSED");
 }
}

