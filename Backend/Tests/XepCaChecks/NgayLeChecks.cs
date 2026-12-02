using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.NgayLe;
using HrmsApi.Constants;
using HrmsApi.Dto.NgayLe;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NgayLe;
using HrmsApi.Services.NgayLe;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

public static class NgayLeChecks
{
 public static async Task Run()
 {
  int passed=0,calls=0;void Check(bool ok,string label){if(!ok)throw new Exception(label);passed++;Console.WriteLine("PASS "+label);}
  var principal=new ClaimsPrincipal(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"tester")},"test"));
  var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=principal } };
  var repo=DispatchProxy.Create<INgayLeData,LeaveStub>();bool missing=false,fail=false;NgayLeInput? saved=null;
  ((LeaveStub)(object)repo).Handler=(name,a)=> {
   calls++;if(fail)throw new Exception("PRIVATE_DATABASE_DETAIL");
   if(name=="SaveAsync"){saved=(NgayLeInput)a[1]!;Check((string)a[2]! == "tester","audit from authenticated context");}
   return name switch {
    "SaveAsync"=>Task.FromResult<NgayLeDto?>(missing?null:new(){Id=42,TenNgayLe=saved!.TenNgayLe}),
    "GetDetailAsync"=>Task.FromResult<NgayLeDto?>(missing?null:new(){Id=42}),
    "GetListAsync"=>Task.FromResult(new List<NgayLeDto>()),
    "DeleteAsync"=>Task.FromResult(missing?0:1),_=>throw new Exception(name)
   };
  };
  var service=new NgayLeServices(repo,context,NullLogger<NgayLeServices>.Instance);
  NgayLeInput Input()=>new(){TenNgayLe=" Holiday ",TuNgay=new(2026,9,2,8,0,0),DenNgay=new(2026,9,2,17,0,0),Nam=2026,LoaiNgayLe="L"};
  Check((await service.CreateAsync(Input())).Data?.Id==42 && saved!.TenNgayLe=="Holiday" && saved.TuNgay.TimeOfDay==TimeSpan.Zero,"create normalizes name and dates");
  Check((await service.UpdateAsync(42,Input())).IsResults,"update existing holiday");
  var bad=Input();bad.DenNgay=new(2026,9,1);var before=calls;
  Check((await service.CreateAsync(bad)).Message==NgayLeConstants.InvalidDateRange && calls==before,"invalid range rejected before SQL");
  bad=Input();bad.TenNgayLe=new string('x',151);Check(!(await service.CreateAsync(bad)).IsResults && calls==before,"name length rejected");
  bad=Input();bad.LoaiNgayLe="AB";Check(!(await service.CreateAsync(bad)).IsResults,"one character type required");
  missing=true;Check((await service.UpdateAsync(42,Input())).Message==NgayLeConstants.NotFound,"missing update");
  Check((await service.GetDetailAsync(42)).Message==NgayLeConstants.NotFound,"missing detail");
  Check((await service.DeleteAsync(42)).Message==NgayLeConstants.NotFound,"missing delete");missing=false;
  Check((await service.DeleteAsync(42)).Data,"delete succeeds");
  Check((await service.GetListAsync(2026,null,true,null)).Data is {Count:0},"empty list succeeds");
  fail=true;Check((await service.GetDetailAsync(42)).Message==ErrorMessagesCode.Common.InternalError,"internal error hidden");fail=false;
  var db=DispatchProxy.Create<IDbHelper,LeaveStub>();
  ((LeaveStub)(object)db).Handler=(name,a)=> {
   var sql=(string)a[0]!;var parameters=(SqlParameter[])a[2]!;
   Check(sql.Contains("OUTPUT INSERTED.*") && !sql.Contains("IDENTITY_INSERT"),"SQL uses generated identity");
   Check(parameters.Single(p=>p.ParameterName=="@TuNgay").SqlDbType==System.Data.SqlDbType.Date
    && parameters.Single(p=>p.ParameterName=="@TenNgayLe").Size==150
    && parameters.Single(p=>p.ParameterName=="@Now").Scale==7,"typed schema parameters");
   return Task.FromResult<NgayLeDto?>(new(){Id=42});
  };
  await new NgayLeData(db).SaveAsync(null,Input(),"tester",DateTime.Now);
  var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddSingleton<INgayLeServices>(service);
  services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<NgayLeQueries>().AddTypeExtension<NgayLeMutations>().AddAuthorization();
  await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
  var schema=executor.Schema.ToString();Check(new[]{"danhSachNgayLe(","thongTinNgayLe(","createNgayLe(","updateNgayLe(","deleteNgayLe("}.All(schema.Contains),"GraphQL CRUD contract");
  var document="mutation { createNgayLe(input: {tenNgayLe: \"Holiday\",tuNgay: \"2026-09-02T00:00:00+07:00\",denNgay: \"2026-09-02T00:00:00+07:00\",nam:2026,loaiNgayLe:\"L\",trangThai:true}) {isResults message data {id}} }";
  var request=OperationRequestBuilder.New().SetDocument(document).SetUser(principal).Build();var result=(await executor.ExecuteAsync(request)).ExpectOperationResult();
  Check(result.Errors is null or {Count:0},"authenticated create mutation executes");
  var anonymous=(await executor.ExecuteAsync(document)).ExpectOperationResult();Check(anonymous.Errors is {Count:>0},"anonymous CRUD denied");
  Console.WriteLine($"ALL {passed} NGAY LE CHECKS PASSED");
 }
}
