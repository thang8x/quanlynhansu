using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Constants;
using HrmsApi.Controllers;
using HrmsApi.Controllers.BaoHiemXaHoi;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

if(args.Contains("--sql"))
{
    try { await SqlChecks.Run(); } catch(Exception ex) { Console.Error.WriteLine(ex); Environment.ExitCode=1; }
    return;
}
await HoSoChecks.Run();
int passed=0, calls=0; void Check(bool value,string label) { if(!value)throw new Exception(label); passed++;Console.WriteLine("PASS "+label); }
var user=new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,"tester")],"test"));
var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=user } };
var data=DispatchProxy.Create<IBHXHCauHinhTyLeData, Stub>();
var rows=new Dictionary<int,BHXHCauHinhTyLeDto>();int next=1;bool fail=false;
BHXHCauHinhTyLeInput? captured=null;string? actor=null;DateTime audit=default;
((Stub)(object)data).Handler=(name,a)=>
{
    calls++;if(fail)throw new Exception("PRIVATE_DB_DETAILS");
    switch(name)
    {
        case "GetListAsync":return Task.FromResult(new BHXHCauHinhTyLePage { Items=rows.Values.ToList(),PageIndex=(int)a[2]!,PageSize=(int)a[3]!,TotalRecords=rows.Count });
        case "GetDetailAsync":return Task.FromResult(rows.GetValueOrDefault((int)a[0]!));
        case "DeleteAsync":return Task.FromResult(rows.Remove((int)a[0]!)?1:0);
        case "SaveAsync":
            int? id=(int?)a[0];captured=(BHXHCauHinhTyLeInput)a[1]!;actor=(string)a[2]!;audit=(DateTime)a[3]!;
            if(id.HasValue&&!rows.ContainsKey(id.Value))return Task.FromResult<BHXHCauHinhTyLeDto?>(null);
            var result=new BHXHCauHinhTyLeDto { MaCauHinh=id??next++,TuNgay=captured.TuNgay,DenNgay=captured.DenNgay,TyLeDNBHXH=captured.TyLeDNBHXH,ApDung=captured.ApDung };
            rows[result.MaCauHinh]=result;return Task.FromResult<BHXHCauHinhTyLeDto?>(result);
        default:throw new Exception(name);
    }
};
var service=new BHXHCauHinhTyLeServices(data,context,NullLogger<BHXHCauHinhTyLeServices>.Instance,new Clock());
BHXHCauHinhTyLeInput Input()=>new() { TuNgay=new(2026,11,4),TyLeDNBHXH=1.25m,TyLeDNBHYT=2,TyLeDNBHTN=3,TyLeNLDBHXH=4,TyLeNLDBHYT=5,TyLeNLDBHTN=6,GhiChu=" note " };
var input=Input();var created=await service.CreateAsync(input);
Check(created.IsResults&&created.Data!.MaCauHinh==1&&captured!.DenNgay is null,"create accepts open-ended date and returns identity");
Check(actor=="tester"&&audit==new DateTime(2026,11,4,10,0,0)&&captured!.GhiChu=="note"&&input.GhiChu==" note ","audit UTC+7 and normalization preserve caller input");
Check((await service.GetDetailAsync(1)).Data?.MaCauHinh==1,"detail reads saved row");
Check((await service.GetDetailAsync(99)).Message==BHXHConstants.NotFound,"missing detail reports not found");
Check((await service.UpdateAsync(99,Input())).Message==BHXHConstants.NotFound,"update does not insert missing ID");
Check((await service.UpdateAsync(1,Input())).IsResults,"update existing configuration");
Check((await service.GetListAsync(null,null,1,20)).Data?.TotalRecords==1,"list returns page and count");
async Task Reject(BHXHCauHinhTyLeInput value,string code,string label)
{
 int before=calls;var result=await service.CreateAsync(value);Check(!result.IsResults&&result.Message==code&&calls==before,label);
}
await Reject(null!,ErrorMessagesCode.Common.InvalidInput,"null input rejected before SQL");
var bad=Input();bad.DenNgay=bad.TuNgay.AddDays(-1);await Reject(bad,BHXHConstants.InvalidDates,"reversed dates rejected");
bad=Input();bad.TuNgay=default;await Reject(bad,BHXHConstants.InvalidDates,"missing start date rejected");
foreach(var rate in new[]{-0.01m,100.01m,1.001m}) {bad=Input();bad.TyLeDNBHXH=rate;await Reject(bad,BHXHConstants.InvalidRate,"rate range/precision rejected "+rate);}
// Exercise each rate, rather than just the first property.
foreach(var property in typeof(BHXHCauHinhTyLeInput).GetProperties().Where(p=>p.PropertyType==typeof(decimal)))
{bad=Input();property.SetValue(bad,101m);await Reject(bad,BHXHConstants.InvalidRate,"validated "+property.Name);}
bad=Input();bad.GhiChu=new string('a',256);await Reject(bad,ErrorMessagesCode.Common.InvalidInput,"oversized note rejected");
bad=Input();bad.TyLeDNBHXH=0;bad.TyLeNLDBHXH=100;bad.DenNgay=bad.TuNgay;Check((await service.CreateAsync(bad)).IsResults,"rate and date boundary values accepted");
Check(!(await service.GetListAsync(null,null,0,20)).IsResults&&!(await service.GetListAsync(null,null,1,201)).IsResults,"paging limits validated");
Check(!(await service.UpdateAsync(0,Input())).IsResults&&!(await service.DeleteAsync(0)).IsResults,"invalid keys rejected");
Check((await service.DeleteAsync(1)).Data==true&&(await service.DeleteAsync(1)).Message==BHXHConstants.NotFound,"delete and repeated delete report correct outcome");
context.HttpContext!.User=new(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,new string('x',21))],"test"));
await Reject(Input(),ErrorMessagesCode.Common.InvalidCurrentUser,"audit identity longer than nvarchar20 rejected");
context.HttpContext.User=new(new ClaimsIdentity());await Reject(Input(),ErrorMessagesCode.Common.InvalidCurrentUser,"anonymous service mutation rejected");
Check(!(await service.GetListAsync(null,null,1,20)).IsResults,"anonymous service read rejected");
context.HttpContext.User=user;fail=true;Check((await service.CreateAsync(Input())).Message==ErrorMessagesCode.Common.InternalError,"internal database details hidden");fail=false;
var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddSingleton<IBHXHCauHinhTyLeServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
.AddTypeExtension<BHXHCauHinhTyLeQueries>().AddTypeExtension<BHXHCauHinhTyLeMutations>().AddAuthorization();
await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
async Task<int> Execute(string document,string field)
{
 var op=(await executor.ExecuteAsync(OperationRequestBuilder.New().SetDocument(document).SetUser(user).Build())).ExpectOperationResult();
 Check(op.Errors is null or {Count:0},"GraphQL "+field+": "+string.Join("; ",op.Errors?.Select(e=>e.Message)??[]));
 var body=((HotChocolate.Text.Json.ResultDocument)op.Data!.Value.Value!).Data.GetProperty(field);
 Check(body.GetProperty("isResults").GetBoolean(),"GraphQL business result "+field);
 if(field=="createBHXHCauHinhTyLe")
 { Check(body.GetProperty("data").GetProperty("apDung").GetBoolean(),"GraphQL default ApDung=true");return body.GetProperty("data").GetProperty("maCauHinh").GetInt32(); }
 return 0;
}
const string values="tuNgay:\"2026-11-04\",tyLeDNBHXH:1.25,tyLeDNBHYT:2,tyLeDNBHTN:3,tyLeNLDBHXH:4,tyLeNLDBHYT:5,tyLeNLDBHTN:6";
int key=await Execute("mutation { createBHXHCauHinhTyLe(input:{"+values+"}) {isResults message data {maCauHinh tuNgay denNgay apDung}}}","createBHXHCauHinhTyLe");
await Execute("{ thongTinBHXHCauHinhTyLe(maCauHinh:"+key+") {isResults data{maCauHinh}}}","thongTinBHXHCauHinhTyLe");
await Execute("{ danhSachBHXHCauHinhTyLe(apDung:true,ngay:\"2026-11-04\") {isResults data{totalRecords totalPages items{maCauHinh}}}}","danhSachBHXHCauHinhTyLe");
await Execute("mutation { updateBHXHCauHinhTyLe(maCauHinh:"+key+",input:{"+values+",apDung:false}) {isResults data{apDung}}}","updateBHXHCauHinhTyLe");
await Execute("mutation { deleteBHXHCauHinhTyLe(maCauHinh:"+key+") {isResults data}}","deleteBHXHCauHinhTyLe");
int beforeAnonymous=calls;
Check((await executor.ExecuteAsync("{ danhSachBHXHCauHinhTyLe {isResults} }")).ExpectOperationResult().Errors is {Count:>0}&&calls==beforeAnonymous,"anonymous GraphQL read blocked");
Check((await executor.ExecuteAsync("mutation {deleteBHXHCauHinhTyLe(maCauHinh:1){isResults}}" )).ExpectOperationResult().Errors is {Count:>0}&&calls==beforeAnonymous,"anonymous GraphQL mutation blocked");
Directory.CreateDirectory("bin/BHXHVerify");File.WriteAllText("bin/BHXHVerify/schema.graphql",executor.Schema.ToString());
Console.WriteLine($"ALL {passed} BHXH CHECKS PASSED");
public class Stub:DispatchProxy {public Func<string,object?[],object?> Handler=null!;protected override object? Invoke(MethodInfo? m,object?[]? a)=>Handler(m!.Name,a??[]);}
public sealed class Clock:TimeProvider {public override DateTimeOffset GetUtcNow()=>new(2026,11,4,3,0,0,TimeSpan.Zero);}
