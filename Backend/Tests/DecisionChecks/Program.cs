using QdnsErrors = HrmsApi.Constants.ErrorMessagesCode.QuyetDinhNhanSu;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Dto.QuyetDinhNhanSu;
using HrmsApi.Repositories;
using HrmsApi.Repositories.QuyetDinhNhanSu;
using HrmsApi.Services.QuyetDinhNhanSu;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Logging;
static void Check(bool ok,string name){if(!ok)throw new Exception(name);Console.WriteLine("PASS "+name);}
var input=new QuyetDinhSaveInput{LoaiQuyetDinh="09001",NgayQuyetDinh=new(2026,11,30),NgayHieuLuc=new(2026,12,1),TieuDe="Kiểm thử"};
Check(QuyetDinhService.Validate(input)==null,"valid appointment-only or empty draft");
input.LoaiQuyetDinh="0901";Check(QuyetDinhService.Validate(input)==null,"master type uses prefix 09 and maximum CHAR(5) capacity");input.LoaiQuyetDinh="09001";
input.NhanViens=[new(){MaNhanVien="000123"},new(){MaNhanVien="000123"}];Check(QuyetDinhService.Validate(input)==QdnsErrors.DuplicateEmployee,"duplicate employee returns public code");input.NhanViens=[];
foreach(var from in QuyetDinhService.Statuses) foreach(var to in QuyetDinhService.Statuses) {
    var expected=from!="99" && (to=="99" || (from,to) is ("01","02") or ("02","03") or ("02","04") or ("03","02") or ("04","03") or ("04","05"));
    Check(QuyetDinhService.CanTransition(from,to)==expected,$"transition {from}->{to}");
}
var repository=DispatchProxy.Create<IQuyetDinhData,Stub>(); var fakeUow=new FakeUow(); var calls=new List<string>();
((Stub)(object)repository).Handler=(name,values)=>{calls.Add(name);return name switch{
    "InsertAsync"=>Task.FromResult(1L),"SaveChildrenAsync"=>Task.CompletedTask,"UpdateAsync"=>Task.CompletedTask,"ChangeStatusAsync"=>Task.CompletedTask,
    "GetAsync"=>Task.FromResult<QuyetDinhDto?>(new(){Id=1,TrangThai="01",CreatedBy="tester",RowVersion="0x0000000000000001"}),
    _=>throw new Exception(name)
};};
var context=new HttpContextAccessor{HttpContext=new DefaultHttpContext{User=new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim(ClaimTypes.Role,"0")],"test"))}};
var service=new QuyetDinhService(repository,fakeUow,context,NullLogger<QuyetDinhService>.Instance);
Check((await service.SaveAsync(input)).IsResults && fakeUow.Commits==1 && calls.IndexOf("SaveChildrenAsync")>calls.IndexOf("InsertAsync"),"service commits header and bulk details together");
((Stub)(object)repository).Handler=(name,values)=>name=="InsertAsync"?Task.FromResult(2L):throw new InvalidOperationException("private details");
var failed = await service.SaveAsync(input);
Check(!failed.IsResults && fakeUow.Rollbacks==1,"bulk failure rolls back header");
Check(failed.Message==QdnsErrors.InternalError,"unexpected exception returns code without private details");
((Stub)(object)repository).Handler=(name,values)=>Task.FromResult<QuyetDinhDto?>(null);
Check((await service.GetAsync(999)).Message==QdnsErrors.NotFound,"missing decision returns constant code");
Check((await service.ListAsync(null,null,0,10)).Message==QdnsErrors.InvalidFilter,"invalid filters return constant code");
Check(QdnsErrors.IsKnown(QdnsErrors.Conflict) && !QdnsErrors.IsKnown("private details"),"only contract codes are exposed");
var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();services.AddSingleton(service);
services.AddGraphQLServer().AddQueryType<HrmsApi.Controllers.RootQueries>().AddMutationType<HrmsApi.Controllers.RootMutations>()
.AddTypeExtension<HrmsApi.Controllers.QuyetDinhNhanSu.QuyetDinhQueries>().AddTypeExtension<HrmsApi.Controllers.QuyetDinhNhanSu.QuyetDinhMutations>().AddAuthorization();
await using var provider=services.BuildServiceProvider();var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema=executor.Schema.ToString();foreach(var name in new[]{"taoQuyetDinhNhanSu","capNhatQuyetDinhNhanSu","huyQuyetDinhNhanSu","capNhatTrangThaiQuyetDinhNhanSu","thongTinQuyetDinhNhanSu","danhSachQuyetDinhNhanSu"})Check(schema.Contains(name),"GraphQL "+name);
if(args.Length>0 && !args[0].StartsWith("--"))await File.WriteAllTextAsync(args[0],schema);
if(args.Contains("--sql")) {
 var config=new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory()).AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json",true).AddEnvironmentVariables().Build();
 var db=new DbHelper(config);await using var connection=await db.CreateConnectionAsync();await using var transaction=(SqlTransaction)await connection.BeginTransactionAsync();
 var sqlUow=new RollbackUow(connection,transaction);var real=new QuyetDinhData(db);using var testLogger=LoggerFactory.Create(builder=>builder.AddConsole());var sqlService=new QuyetDinhService(real,sqlUow,context,testLogger.CreateLogger<QuyetDinhService>());
 try {
  async Task<string?> Scalar(string sql){await using var cmd=new SqlCommand(sql,connection,transaction);return (await cmd.ExecuteScalarAsync())?.ToString();}
  var employee=await Scalar("SELECT TOP(1) MaNhanVien FROM dbo.NhanVien WHERE MaNhanVien NOT LIKE '%[^0-9]%' ORDER BY MaNhanVien");
  var type=await Scalar("SELECT TOP(1) MaKey FROM dbo.MasterCode WHERE MaKey LIKE '09%' ORDER BY MaKey");
  var component=await Scalar("SELECT TOP(1) Id FROM dbo.ThanhPhanLuong WHERE TrangThai=1 ORDER BY Id");
  if(type==null) { await Scalar("INSERT dbo.MasterCode(MaKey,TenGiaTri) VALUES('09999',N'[ROLLBACK TEST] Loại quyết định'); SELECT '09999';"); type="09999"; }
  if(component==null) component=await Scalar("INSERT dbo.ThanhPhanLuong(MaThanhPhan,TenThanhPhan,LoaiThanhPhan,TinhLuong,TinhDongBHXH,TinhThueTNCN,CanCuHopDong,TrangThai,CreatedAt) VALUES('ROLLBACK_TEST',N'Test thành phần lương','L',1,1,1,0,1,SYSDATETIME());SELECT CONVERT(bigint,SCOPE_IDENTITY());");
  Check(employee!=null && type!=null && component!=null,"SQL rollback-only fixture prerequisites exist");
  var save=new QuyetDinhSaveInput{LoaiQuyetDinh=type!,TieuDe="[ROLLBACK TEST] Quyết định",NgayQuyetDinh=DateTime.Today,NgayHieuLuc=DateTime.Today,NhanViens=[new(){MaNhanVien=employee!.Trim(),Luongs=[new(){ThanhPhanLuongId=long.Parse(component!),GiaTriCu=0,GiaTriMoi=12500000,NgayBatDau=DateTime.Today}]}]};
  var job=await Scalar("SELECT TOP(1) CONCAT(MaBoPhan,'|',MaChucVu) FROM dbo.ChucVu WHERE MaBoPhan IS NOT NULL ORDER BY MaChucVu");
  if(job!=null) { var fields=job.Split('|'); save.NhanViens[0].BoNhiems=[new(){MaBoPhanMoi=fields[0].Trim(),MaChucVuMoi=fields[1].Trim(),NgayHieuLuc=DateTime.Today,LoaiBienDong="B"}]; }
  var created=await sqlService.SaveAsync(save);Check(created.IsResults,"SQL create: "+created.Message);var doc=created.Data!;
  Check(doc.TrangThai=="01" && doc.SoQuyetDinh!.StartsWith("QD-") && doc.NhanViens.Single().Luongs.Single().GiaTriMoi==12500000,"SQL bulk employee and salary map generated IDs");
  if(job!=null)Check(doc.NhanViens[0].BoNhiems.Count==1,"SQL appointment details inserted via bulk stage");
  var stableId=doc.NhanViens[0].Id;var version=doc.RowVersion;
  var edit=new QuyetDinhUpdateInput{Id=doc.Id,RowVersion=version,LoaiQuyetDinh=save.LoaiQuyetDinh,TieuDe=save.TieuDe,NgayQuyetDinh=save.NgayQuyetDinh,NgayHieuLuc=save.NgayHieuLuc,NhanViens=save.NhanViens};
  Check(QuyetDinhService.ValidVersion(version),"RowVersion serializes as exact 8-byte hex token");
  edit.NhanViens[0].Luongs[0].GiaTriMoi=13500000;var updated=await sqlService.SaveAsync(edit);Check(updated.IsResults,"SQL update: "+updated.Message);
  Check(updated.Data!.NhanViens[0].Id==stableId && updated.Data.RowVersion!=version,"SQL preserves employee ID and updates RowVersion");
  Check(!(await sqlService.SaveAsync(edit)).IsResults,"SQL stale RowVersion rejected");doc=updated.Data;
  var salaryBaseline=doc.NhanViens[0].Luongs[0].GiaTriCu;
  edit.RowVersion=doc.RowVersion;edit.NhanViens[0].Luongs[0].GiaTriCu=987654;
  var protectedBaseline=await sqlService.SaveAsync(edit);Check(protectedBaseline.IsResults && protectedBaseline.Data!.NhanViens[0].Luongs[0].GiaTriCu==salaryBaseline,"SQL protects original salary baseline on update");doc=protectedBaseline.Data!;
  foreach(var target in new[]{"02","03","02","04","05","99"}) {
    var changed=await sqlService.ChangeStatusAsync(new(){Id=doc.Id,RowVersion=doc.RowVersion,TrangThai=target});Check(changed.IsResults,"SQL status "+target+": "+changed.Message);doc=changed.Data!;
    Check(doc.TrangThai==target && doc.NhanViens[0].Id==stableId,"SQL state persisted without losing details");
    if(target=="02") { edit.RowVersion=doc.RowVersion;Check(!(await sqlService.SaveAsync(edit)).IsResults,"SQL editing submitted decision is blocked"); }
    if(target is "02" or "04" or "05")Check(doc.DaChotDanhSach && doc.NgayChotDanhSach!=null,"SQL freezes employee list for submitted or final states");
    if(target=="03")Check(!doc.DaChotDanhSach && doc.NgayChotDanhSach==null,"SQL adjustment state unlocks the list");
  }
  Check(doc.NguoiBanHanh=="tester" && doc.NgayBanHanh!=null,"SQL audit issue identity and timestamp");
  Check(!(await sqlService.ChangeStatusAsync(new(){Id=doc.Id,RowVersion=doc.RowVersion,TrangThai="01"})).IsResults,"SQL cancelled terminal state");
  context.HttpContext!.User=new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,"hod"),new Claim(ClaimTypes.Role,"4")],"test"));
  Check(!(await sqlService.SaveAsync(save)).IsResults,"SQL HOD cannot create decisions through service");
  context.HttpContext.User=new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim(ClaimTypes.Role,"0")],"test"));
  var countBefore=await Scalar("SELECT COUNT(*) FROM dbo.QuyetDinhNhanSu");
  save.NhanViens[0].Luongs[0].ThanhPhanLuongId=long.MaxValue;
  Check(!(await sqlService.SaveAsync(save)).IsResults,"SQL invalid detail rejected after stage bulk");
  Check(await Scalar("SELECT COUNT(*) FROM dbo.QuyetDinhNhanSu")==countBefore,"SQL rollback leaves no partial header");
 } finally { await transaction.RollbackAsync(); }
 var page=await real.GetPageAsync(null,null,1,10);Check(page.Items.Count<=10 && page.TotalRecords>=page.Items.Count,"SQL paged list reads headers and departments");
 Console.WriteLine("SQL checks rolled back; no decision test data committed.");
}
Console.WriteLine("Decision checks passed.");
public class Stub:DispatchProxy{public Func<string,object?[],object?> Handler=null!;protected override object? Invoke(MethodInfo? method,object?[]? values)=>Handler(method!.Name,values!);}
public class FakeUow:IUnitOfWorks{public SqlConnection? Connection=>null;public SqlTransaction? Transaction=>null;public int Commits,Rollbacks;public Task BeginTransactionAsync()=>Task.CompletedTask;public Task CommitAsync(){Commits++;return Task.CompletedTask;}public Task RollbackAsync(){Rollbacks++;return Task.CompletedTask;}}
public class RollbackUow(SqlConnection connection,SqlTransaction transaction):IUnitOfWorks{public SqlConnection? Connection=>connection;public SqlTransaction? Transaction=>transaction;public Task BeginTransactionAsync(){transaction.Save("decision_operation");return Task.CompletedTask;}public Task CommitAsync()=>Task.CompletedTask;public Task RollbackAsync(){transaction.Rollback("decision_operation");return Task.CompletedTask;}}
