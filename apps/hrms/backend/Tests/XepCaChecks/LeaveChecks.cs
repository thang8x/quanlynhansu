using HrmsApi.Constants;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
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

public static class LeaveChecks
{
 public static async Task Run()
 {
  int passed=0;
  void Check(bool ok,string label) { if(!ok) throw new Exception(label); passed++; Console.WriteLine("PASS "+label); }
  var repo=DispatchProxy.Create<IXepCaData,LeaveStub>(); var uow=new LeaveFakeUow();
  var identity=new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim(ClaimTypes.Role,"0")},"test");
  var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=new ClaimsPrincipal(identity) } };
  var service=new XepCaServices(repo,NullLogger<XepCaServices>.Instance,uow,context,new ConfigurationBuilder().Build());
  var day=new DateTime(2026,9,2);
  List<PhanCongCaDto> rows=[]; bool overlap=false; int updateCalls=0; int failUpdate=0; NhanVienNghiPhepDto? saved=null;
  PhanCongCaDto Row(int start=6,int end=14,int offset=0) => new() { Id=offset+1,MaNhanVien="000001",MaBoPhan="01",NgayLamViec=day.AddDays(offset),ThoiGianBatDau=day.AddDays(offset).AddHours(start),ThoiGianKetThuc=day.AddDays(offset).AddHours(end) };
  ((LeaveStub)(object)repo).Handler=(name,a)=> {
   Check(a.Contains(uow),"shared transaction: "+name);
   return name switch {
    "GetLeaveEmployeeAsync"=>Task.FromResult(new List<NhanVienXepCaDto>{new(){MaNhanVien="000001",MaBoPhan="01"}}),
    "LeaveTypeExistsAsync"=>Task.FromResult(true),
    "LeaveOverlapsAsync"=>Task.FromResult(overlap),
    "GetLeaveSchedulesAsync"=>Task.FromResult(rows),
    "InsertLeaveAsync"=> Save((NhanVienNghiPhepDto)a[0]!),
    "UpdateLeaveScheduleAsync"=>Task.FromResult(++updateCalls==failUpdate?0:1),
    _=>throw new Exception(name)
   };
  };
  Task<long> Save(NhanVienNghiPhepDto value) { saved=value; return Task.FromResult(42L); }
  async Task RunCase(string label,DateTime from,DateTime to,decimal? days,string? error=null)
  {
   var commits=uow.Commits; var rollbacks=uow.Rollbacks; updateCalls=0; saved=null;
   var result=await service.CreateNhanVienNghiPhepAsync(new(){MaNhanVien="000001",LoaiNghiPhep="NP001",LyDoNghi="Family",TuNgay=from,DenNgay=to});
   Check(days.HasValue ? result.IsResults && saved?.SoNgayNghi==days && saved.TinhTrang=="A" && uow.Commits==commits+1
     : !result.IsResults && result.Message==error && uow.Rollbacks==rollbacks+1 && uow.Commits==commits,label+" "+result.Message);
  }
  rows=[Row()]; await RunCase("4 hours at end",day.AddHours(10),day.AddHours(14),.5m); Check(rows[0].ThoiGianKetThuc==day.AddHours(10),"remaining start interval");
  rows=[Row()]; await RunCase("4 hours at start",day.AddHours(6),day.AddHours(10),.5m); Check(rows[0].ThoiGianBatDau==day.AddHours(10),"remaining end interval");
  rows=[Row()]; await RunCase("6 hours",day.AddHours(8),day.AddHours(14),1m); Check(rows[0].ToanCa && rows[0].ThoiGianBatDau==day && rows[0].ThoiGianKetThuc==day,"full shift midnight");
  rows=[Row(6,9)]; await RunCase("short full shift",day.AddHours(6),day.AddHours(9),1m);
  rows=[Row()]; await RunCase("under 4 hours",day.AddHours(12),day.AddHours(14),null,NghiPhepConstants.LeaveDurationUnsupported);
  rows=[Row()]; await RunCase("split shift",day.AddHours(8),day.AddHours(12),null,NghiPhepConstants.LeaveSplitsShift);
  foreach(var firstHalf in new[]{false,true}) foreach(var lastHalf in new[]{false,true}) {
   rows=[Row(),Row(offset:1),Row(offset:2)];
   await RunCase("three days",day.AddHours(firstHalf?10:0),lastHalf?day.AddDays(2).AddHours(10):day.AddDays(3),3m-(firstHalf?.5m:0)-(lastHalf?.5m:0));
  }
  rows=[Row(22,30)]; await RunCase("overnight",day.AddDays(1).AddHours(2),day.AddDays(1).AddHours(6),.5m);
  rows=[Row(),Row(offset:2)]; await RunCase("unscheduled middle day",day,day.AddDays(3),2m);
  rows=[]; await RunCase("no schedule",day,day.AddDays(1),null,NghiPhepConstants.NoScheduleFound);
  rows=[Row(),Row()]; await RunCase("multiple shifts",day,day.AddDays(1),null,NghiPhepConstants.MultipleShiftsUnsupported);
  rows=[Row()]; rows[0].IsLocked=true; await RunCase("locked schedule accepts leave",day,day.AddDays(1),1m); Check(rows[0].IsLocked,"leave preserves lock flag");
  rows=[Row()]; rows[0].MaLoaiNghiPhep="NP001"; await RunCase("previously changed",day,day.AddDays(1),null,NghiPhepConstants.LeaveOverlap);
  rows=[Row()]; overlap=true; await RunCase("overlap",day,day.AddDays(1),null,NghiPhepConstants.LeaveOverlap); overlap=false;
  rows=[Row(),Row(offset:1)]; failUpdate=2; await RunCase("second update conflict rolls back",day,day.AddDays(2),null,NghiPhepConstants.UpdateConflict); failUpdate=0;
  identity.RemoveClaim(identity.FindFirst(ClaimTypes.Role)!); identity.AddClaim(new(ClaimTypes.Role,"4")); identity.AddClaim(new("MaBoPhan","02"));
  rows=[Row()]; await RunCase("HOD outside scope",day,day.AddDays(1),null,NghiPhepConstants.AccessDenied);
  var services=new ServiceCollection(); services.AddLogging();services.AddAuthorization();services.AddSingleton<IXepCaServices>(service);
  services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<XepCaQueries>().AddTypeExtension<XepCaMutations>().AddAuthorization();
  await using var provider=services.BuildServiceProvider();
  var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync(); var schema=executor.Schema.ToString();
  Check(schema.Contains("taoNhanVienNghiPhep(") && schema.Contains("soPhanCongCapNhat:"),"GraphQL contract");
  var input=typeof(NhanVienNghiPhepInput).GetProperties().Select(p=>p.Name).ToArray();
  Check(input.Length==5 && !input.Contains("TinhTrang"),"client cannot choose status or schedules");
  Console.WriteLine($"ALL {passed} LEAVE CHECKS PASSED");
 }
}
public class LeaveStub:DispatchProxy
{
 public Func<string,object?[],object?> Handler=null!;
 protected override object? Invoke(MethodInfo? method,object?[]? args)=>Handler(method!.Name,args!);
}
public class LeaveFakeUow:IUnitOfWorks
{
 public SqlConnection? Connection=>null; public SqlTransaction? Transaction=>null;
 public int Commits,Rollbacks;
 public Task BeginTransactionAsync()=>Task.CompletedTask;
 public Task CommitAsync(){Commits++;return Task.CompletedTask;}
 public Task RollbackAsync(){Rollbacks++;return Task.CompletedTask;}
}
