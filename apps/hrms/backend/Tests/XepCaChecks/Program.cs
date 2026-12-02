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

void Check(bool value,string name) { if (!value) throw new Exception(name); Console.WriteLine("PASS "+name); }
if(args.Contains("--may-cham-cong-checks")) { await MayChamCongChecks.Run(); return; }
if(args.Contains("--attendance-sql-checks")) { await AttendanceSqlChecks.Run(); return; }
if(args.Contains("--attendance-preview-checks")) { AttendanceRowsChecks.Run(); await AttendancePreviewChecks.Run(); await AttendanceApiChecks.Run(); return; }
if(args.Contains("--ky-luong-checks")) { await KyLuongChecks.Run(); return; }
if(args.Contains("--service-charge-checks")) { await ServiceChargeChecks.Run(); return; }
if(args.Contains("--service-charge-schema")) { await ServiceChargeChecks.Run(true); return; }
if(args.Contains("--service-charge-sql-checks")) { await ServiceChargeChecks.RunSqlAsync(); return; }
if(args.Contains("--service-charge-allocation-sql-checks")) { await ServiceChargeChecks.RunAllocationSqlAsync(); return; }
if(args.Contains("--ky-luong-schema")) { await KyLuongChecks.Run(true); return; }
if(args.Contains("--ky-luong-sql-checks")) { await KyLuongChecks.RunSqlAsync(); return; }
if(args.Contains("--ky-cham-cong-checks")) { await KyChamCongChecks.Run(); return; }
if(args.Contains("--ngay-le-checks")) { await NgayLeChecks.Run(); return; }
if(args.Contains("--administrative-time-checks")) { await AdministrativeTimeChecks.Run(); return; }
if(args.Contains("--rotation-checks")) { await RotationChecks.Run(); return; }
if(args.Contains("--sql-integration")) { await SqlIntegration.Run(); return; }
if(args.Contains("--leave-history-checks")) { await LeaveHistoryChecks.Run(); return; }
if(args.Contains("--leave-checks")) { await LeaveChecks.Run(); return; }
if(args.Contains("--doisoat-checks")) { await DoiSoatCongChecks.Run(); return; }
var calls=new List<string>(); var uow=new FakeUow(); var repo=DispatchProxy.Create<IXepCaData,Stub>();
var principal=new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim("maNhanVien","000001"),new Claim(ClaimTypes.Role,"0") },"test"));
var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=principal } };
var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> { ["XepCa:ActiveEmployeeStatus"]="1" }).Build();
var service=new XepCaServices(repo,NullLogger<XepCaServices>.Instance,uow,context,config);
string? businessError=null; bool fail=false; object?[]? assignArgs=null; object?[]? individualArgs=null; PhanCongCaInput? individualInput=null; object?[]? rowAssignArgs=null; object?[]? administrativeArgs=null; object?[]? shiftArgs=null; object?[]? scheduleArgs=null;
object?[]? weeklyApprovalArgs=null;
((Stub)(object)repo).Handler=(name,a)=> {
 calls.Add(name); if(fail) throw new InvalidOperationException("PRIVATE_SQL_DETAILS");
 if(name=="CreateIndividualAssignmentAsync") { individualArgs=a; individualInput=(PhanCongCaInput)a[0]!; Check(a.Contains(uow),"individual assignment shares transaction"); }
 if(name=="AssignAsync") { assignArgs=a; Check(a.Contains(uow),"assignment shared transaction"); }
 if(name=="AssignRowsAsync") { rowAssignArgs=a; Check(a.Contains(uow),"row assignment shared transaction"); }
 if(name=="AssignAdministrativeMonthAsync") { administrativeArgs=a; Check(a.Contains(uow),"administrative schedule shared transaction"); }
 if(name=="ChangeScheduleStatusAsync") Check(a.Contains(uow),"status shared transaction");
 if(name=="ApproveWeeklySchedulesAsync") { weeklyApprovalArgs=a; Check(a.Contains(uow),"weekly approval shared transaction"); }
 if(name=="GetPhanCongCaAsync") scheduleArgs=a;
 if(name is "SaveCaLamViecAsync" or "DeleteCaLamViecAsync") Check(a.Contains(uow),"shift CRUD shared transaction");
 if(name=="GetCaLamViecAsync") shiftArgs=a;
 if(name=="SaveTemplateAsync") Check(a.Contains(uow),"template shared transaction");
 return name switch {
    "GetCaLamViecAsync"=>Task.FromResult((string?)a[3] is string shiftCode ? new List<CaLamViecDto> { new() { MaCa=shiftCode, TenCa="Shift" } } : new List<CaLamViecDto>()),
  "GetPhanCongCaAsync"=>Task.FromResult(new List<PhanCongCaDto>()),
  "GetEmployeesAsync"=>Task.FromResult(new List<NhanVienXepCaDto>()),
  "GetNhanVienChuaXepCaAsync"=>Task.FromResult(new List<NhanVienChuaXepCaRowDto>() {
      new() { MaNhanVien="000002", HoTen="Nguyen Van B", MaBoPhan="01", TenBoPhan="Phat trien", MaChucVu="CV1", TenChucVu="Nhan vien", NgayLamViec=new DateTime(2026,10,3) },
      new() { MaNhanVien="000002", HoTen="Nguyen Van B", MaBoPhan="01", TenBoPhan="Phat trien", MaChucVu="CV1", TenChucVu="Nhan vien", NgayLamViec=new DateTime(2026,10,5) },
      new() { MaNhanVien="000003", HoTen="Tran Thi C", MaBoPhan="01", TenBoPhan="Phat trien", MaChucVu="CV2", TenChucVu="Ke toan", NgayLamViec=new DateTime(2026,10,7) },
      new() { MaNhanVien="000004", HoTen="Le Van D", MaBoPhan="01", TenBoPhan="Phat trien", MaChucVu="CV1", TenChucVu="Nhan vien", NgayLamViec=new DateTime(2026,10,4) },
      new() { MaNhanVien="000004", HoTen="Le Van D", MaBoPhan="01", TenBoPhan="Phat trien", MaChucVu="CV1", TenChucVu="Nhan vien", NgayLamViec=new DateTime(2026,10,6) },
      new() { MaNhanVien="000004", HoTen="Le Van D", MaBoPhan="01", TenBoPhan="Phat trien", MaChucVu="CV1", TenChucVu="Nhan vien", NgayLamViec=new DateTime(2026,10,8) },
    }),
  "GetTemplatesAsync"=>Task.FromResult(new List<LichLamViecMauDto>()),
    "SaveCaLamViecAsync" or "DeleteCaLamViecAsync" or "SaveTemplateAsync" or "DeleteTemplateAsync" or "ChangeScheduleStatusAsync" or "ChangeSwapStatusAsync" or "CreateSwapAsync" or "ApproveSwapAsync"=>Task.FromResult(businessError),
  "LockSchedulesAsync"=>Task.FromResult(7),
  "ApproveWeeklySchedulesAsync"=>Task.FromResult(5),
  "CreateIndividualAssignmentAsync"=>Task.FromResult(42L),
  "AssignAsync"=>Task.FromResult(new List<PhanCongCaLoiDto> { new() { Id=42,MaNhanVien="000002",NgayLamViec=new(2026,10,3) } }),
  "AssignRowsAsync"=>Task.FromResult(new List<PhanCongCaLoiDto> { new() { Id=43,MaNhanVien="000001",NgayLamViec=new(2026,10,3) },new() { Id=44,MaNhanVien="000002",NgayLamViec=new(2026,10,3) } }),
  "AssignAdministrativeMonthAsync"=>Task.FromResult(new List<PhanCongCaLoiDto> { new() { Id=45,MaNhanVien="000001",NgayLamViec=new(2026,10,1) },new() { MaNhanVien="000002",NgayLamViec=new(2026,10,1),Message="Nhan vien da co lich trong ngay" } }),
  "GetScheduleAsync"=>Task.FromResult<PhanCongCaDto?>(new() { Id=42 }),
  "GetSwapAsync"=>Task.FromResult<YeuCauDoiCaDto?>(new() { Id=7,TrangThai="2" }),
  _=>throw new Exception(name)
 };
};
Check(!(await service.GetPhanCongCaAsync(new(2026,10,3),new(2026,10,3),null,null,null)).IsResults,"empty range rejected");
Check(!(await service.GetPhanCongCaAsync(new(2026,10,3),new(2026,10,4),null,null,"9")).IsResults,"invalid status rejected");
Check(!(await service.GetPhanCongCaTheoTuanAsync(DateOnly.MaxValue,null)).IsResults,"week overflow rejected");
var weeklyApproval=await service.DuyetPhanCongCaTheoTuanAsync(new DateOnly(2026,10,5),"01");
Check(weeklyApproval.IsResults && weeklyApproval.Data==5 && weeklyApprovalArgs?[0] is DateOnly weekStart && weekStart==new DateOnly(2026,10,5)
  && (string?)weeklyApprovalArgs[1]=="01" && (string?)weeklyApprovalArgs[2]=="tester","weekly approval forwards week, department, and user");
Check(!(await service.DuyetPhanCongCaTheoTuanAsync(DateOnly.MaxValue,null)).IsResults,"weekly approval rejects date overflow");
Check((await service.GetCaLamViecAsync(null,"C",true)).IsResults,"C work type supported");
Check(!(await service.GetCaLamViecAsync(null,"2",true)).IsResults,"obsolete numeric work type rejected");
Check((await service.GetCaLamViecAsync("01",null,true)).IsResults && (string?)shiftArgs![0]=="01","department shift lookup forwards current department");
Check((await service.GetCaLamViecAsync("-1",null,true)).IsResults && (string?)shiftArgs![0]=="-1","leave shift lookup accepts department -1");
var shiftInput=new CaLamViecInput { MaCa="NEW01",TenCa="New shift",LoaiHinhLamViec="C",LoaiCa="D",MaBoPhan="01",IsActive=true };
Check((await service.SaveCaLamViecAsync(shiftInput,true)).Data?.MaCa=="NEW01","create shift returns saved row");
shiftInput.TenCa="Updated shift";
Check((await service.SaveCaLamViecAsync(shiftInput,false)).Data?.TenCa=="Shift","update shift returns saved row");
Check((await service.DeleteCaLamViecAsync("NEW01")).Data==true,"delete shift soft-deactivates in transaction");
var commitsBeforeAssignment=uow.Commits;
var create=await service.CreatePhanCongCaAsync(new() { MaNhanVien="000002",MaCa="LT1",MaBoPhan="01",MaChucVu="CV01",NgayLamViec=new(2026,10,3),GioBatDau=TimeSpan.FromHours(6),GioKetThuc=TimeSpan.FromHours(14) });
Check(create.IsResults && create.Data?.Id==42 && uow.Commits==commitsBeforeAssignment+1,"create commits mapped schedule");
Check((string)individualArgs![1]! == "tester" && individualInput?.NgayLamViec == new DateTime(2026,10,3),"individual object and JWT audit passed to repository");
Check(individualInput?.MaBoPhan=="01" && individualInput.MaChucVu=="CV01", "individual assignment forwards department and position");
var customStart=TimeSpan.FromHours(22); var customEnd=TimeSpan.FromHours(6);
Check(individualInput!.GioBatDau==TimeSpan.FromHours(6) && individualInput!.GioKetThuc==TimeSpan.FromHours(14),"single assignment forwards frontend times");
Check((await service.CreatePhanCongCaAsync(new() { MaNhanVien="000002",MaCa="LT1",NgayLamViec=new(2026,10,3),GioBatDau=customStart,GioKetThuc=customEnd })).IsResults
  && individualInput!.GioBatDau==customStart && individualInput!.GioKetThuc==customEnd,"single assignment uses frontend times for any shift code");
var update=await service.UpdatePhanCongCaAsync(new UpdatePhanCongCaInput { Id=42,MaNhanVien="000002",MaCa="LT1",NgayLamViec=new(2026,10,3),GioBatDau=customStart,GioKetThuc=customEnd,ToanCa=true,MaLoaiNghiPhep="NP001" });
Check(update.IsResults && (bool?)assignArgs![14]==true && (string?)assignArgs[15]=="NP001","update forwards ToanCa and MaLoaiNghiPhep");
var admin=await service.CreateLichHanhChinhAsync(10,2026);
Check(admin.IsResults && admin.Data?.TongSo==2 && admin.Data.ThanhCong==1 && admin.Data.ThatBai==1
  && administrativeArgs?[0] is int month && month==10 && administrativeArgs[1] is int year && year==2026,"administrative month validates and aggregates assignments");
var invalidAdmin=await service.CreateLichHanhChinhAsync(13,2026);
Check(!invalidAdmin.IsResults,"administrative month rejects invalid month");
var callsBeforeBatch=calls.Count(x=>x=="AssignAsync");
var batch=await service.CreatePhanCongHangLoatAsync(new() { MaBoPhan="01",MaCa="LT1",TuNgay=new(2026,10,3),DenNgay=new(2026,10,10),GioBatDau=TimeSpan.FromHours(6),GioKetThuc=TimeSpan.FromHours(14),DanhSachMaNhanVien=Enumerable.Range(1,10).Select(x=>x.ToString("D6")).ToList() });
Check(batch.IsResults && calls.Count(x=>x=="AssignAsync")==callsBeforeBatch+1,"10 employees x 7 days use one assignment call");
var batchCustom=await service.CreatePhanCongHangLoatAsync(new() { MaBoPhan="01",MaCa="LT1",TuNgay=new(2026,10,3),DenNgay=new(2026,10,10),GioBatDau=customStart,GioKetThuc=customEnd,DanhSachMaNhanVien=["000001"] });
Check(batchCustom.IsResults && individualInput!.GioBatDau==customStart && individualInput!.GioKetThuc==customEnd,"bulk assignment forwards frontend times");
var rowBulk=await service.CreatePhanCongHangLoatAsync(new() {
  DanhSachPhanCong =
  [
    new PhanCongHangLoatRowInput { NgayLamViec = new(2026,10,3), MaNhanVien = "000001", MaCa = "LT1", MaBoPhan = "01", ThoiGianBatDau=new DateTime(2026,10,3).Add(TimeSpan.FromHours(6)),ThoiGianKetThuc=new DateTime(2026,10,3).Add(TimeSpan.FromHours(14)), TrangThai = "2", NguonPhanCong = "1" },
    new PhanCongHangLoatRowInput { NgayLamViec = new(2026,10,3), MaNhanVien = "000002", MaCa = "LT3", MaBoPhan = "01", ThoiGianBatDau=new DateTime(2026,10,3).Add(TimeSpan.FromHours(22)),ThoiGianKetThuc=new DateTime(2026,10,4).Add(TimeSpan.FromHours(6)), TrangThai = "2", NguonPhanCong = "2" }
  ]
});
using var rowPayload = System.Text.Json.JsonDocument.Parse((string)rowAssignArgs![0]!);
var rowItems = rowPayload.RootElement.EnumerateArray().ToList();
Check(rowBulk.IsResults && rowBulk.Data?.TongSo == 2 && calls.Count(x=>x=="AssignRowsAsync")==1 && rowItems.Count == 2 && rowItems[0].GetProperty("MaCa").GetString() == "LT1" && rowItems[1].GetProperty("MaCa").GetString() == "LT3" && rowItems[1].GetProperty("NguonPhanCong").GetString() == "2","bulk assignment preserves per-row rotating shifts and uses one SQL call");
Check(rowItems[1].GetProperty("ThoiGianBatDau").GetDateTime()==new DateTime(2026,10,3,22,0,0)
    && rowItems[1].GetProperty("ThoiGianKetThuc").GetDateTime()==new DateTime(2026,10,4,6,0,0)
    && !rowItems[1].TryGetProperty("NgayKetThuc",out _),"row assignment serializes full overnight timestamps");
var rowCallsBeforeInvalid=calls.Count(x=>x=="AssignRowsAsync");
foreach(var invalidRow in new[]
{
    new PhanCongHangLoatRowInput { NgayLamViec=new(2026,10,3),MaNhanVien="000001",MaCa="LT1",ThoiGianBatDau=new(2026,10,3,14,0,0),ThoiGianKetThuc=new(2026,10,3,6,0,0) },
    new PhanCongHangLoatRowInput { NgayLamViec=new(2026,10,3),MaNhanVien="000001",MaCa="LT1",ThoiGianBatDau=new DateTime(2026,10,3,6,0,0).AddMilliseconds(1),ThoiGianKetThuc=new(2026,10,3,14,0,0) }
})
{
    Check(!(await service.CreatePhanCongHangLoatAsync(new() { DanhSachPhanCong=[invalidRow] })).IsResults
        && calls.Count(x=>x=="AssignRowsAsync")==rowCallsBeforeInvalid,"invalid timestamp range or precision rejected before writes");
}
var plan = await service.GetNhanVienChuaXepCaAsync(new(2026,10,3), new(2026,10,10), "01", null);
Check(plan.IsResults && plan.Data!.Count == 3 && plan.Data[0].MaNhanVien == "000002" && plan.Data[0].DanhSachNgayXepCa.Count == 2 && plan.Data[1].MaNhanVien == "000003" && plan.Data[2].MaNhanVien == "000004" && plan.Data[2].DanhSachNgayXepCa.Count == 3,"employee plan keeps under-6-day staff and groups assigned dates");
businessError="Lich lam viec da khoa";
Check(!(await service.ChangeScheduleStatusAsync(42,new(2026,10,3),false)).IsResults && uow.Rollbacks==1,"locked cancellation rolls back");
businessError=null;
Check((await service.LockPhanCongCaAsync(new() { TuNgay=new(2026,10,3),DenNgay=new(2026,10,10),MaBoPhan="01" })).Data==7,"lock commits transaction");
var template=new LichLamViecMauInput { MaMau="WEEK",TenMau="Week",NgayTrongTuan=new() { new() { ThuTrongTuan=2,MaCa="LT1" },new() { ThuTrongTuan=8,MaCa="OFF" } } };
Check((await service.SaveLichLamViecMauAsync(template,true)).IsResults,"template supports Monday 2 and Sunday 8");
template.NgayTrongTuan.Add(new() { ThuTrongTuan=2,MaCa="LT2" });
Check(!(await service.SaveLichLamViecMauAsync(template,true)).IsResults,"duplicate template weekday rejected");
context.HttpContext!.User=new(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier,"hod"),new Claim("maNhanVien","000001"),new Claim(ClaimTypes.Role,"4") },"test"));
Check((await service.GetPhanCongCaAsync(new(2026,10,3),new(2026,10,4),"02",null,null)).IsResults && (string?)scheduleArgs![2]=="02","authenticated HOD can query a requested department in phase one");
Check((await service.GetCaLamViecAsync("-1",null,true)).IsResults,"HOD can explicitly query leave shifts with department -1");
var callsBeforeStatusWrite=calls.Count;
Check((await service.ChangeScheduleStatusAsync(42,new(2026,10,3),true)).IsResults && calls.Count==callsBeforeStatusWrite+1 && calls[^1]=="ChangeScheduleStatusAsync","schedule writes do not resolve a department scope");
context.HttpContext.User=new(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier,"staff"),new Claim("maNhanVien","000001"),new Claim(ClaimTypes.Role,"5") },"test"));
Check((await service.GetPhanCongCaAsync(new(2026,10,3),new(2026,10,4),null,"000002",null)).IsResults && (string?)scheduleArgs![3]=="000002","authenticated staff can query a requested employee in phase one");
Check((await service.CreatePhanCongCaAsync(new() { MaNhanVien="000001",MaCa="LT1",NgayLamViec=new(2026,10,3) })).IsResults,"authenticated staff can assign without phase-one permission checks");
context.HttpContext.User=principal; fail=true;
var error=await service.GetCaLamViecAsync(null,null,true);
Check(!error.IsResults && error.Message=="INTERNAL_ERROR","exception details hidden"); fail=false;
var services=new ServiceCollection(); services.AddLogging(); services.AddAuthorization(); services.AddSingleton<IXepCaServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<XepCaQueries>().AddTypeExtension<XepCaMutations>().AddAuthorization();
await using var provider=services.BuildServiceProvider(); var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema=executor.Schema.ToString();
foreach(var field in new[] { "caLamViec", "nhanVienXepCa", "nhanVienChuaXepCa", "phanCongCaTheoTuan", "phanCongCaTheoThang", "createCaLamViec", "updateCaLamViec", "deleteCaLamViec", "createPhanCongCa", "updatePhanCongCa", "deletePhanCongCa", "confirmPhanCongCa", "lockPhanCongCa", "duyetPhanCongCaTheoTuan", "createPhanCongHangLoat", "createLichHanhChinh", "applyLichLamViecMau", "createLichLamViecMau", "updateLichLamViecMau", "deleteLichLamViecMau", "doiCa" }) Check(schema.Contains(field+"("),"GraphQL "+field);
Check(!schema.Contains("approveYeuCauDoiCa(") && !schema.Contains("createYeuCauDoiCa("),"phase one has no pending swap workflow");
Check(schema.Contains("toanCa: Boolean!") && schema.Contains("maLoaiNghiPhep: String"),"GraphQL update exposes full-day and leave-type fields");
var queryRequest=OperationRequestBuilder.New().SetDocument("{ caLamViec(loaiHinhLamViec: \"C\") { isResults message data { maCa } } }").SetUser(principal).Build();
var queryResult=(await executor.ExecuteAsync(queryRequest)).ExpectOperationResult();
Check(queryResult.Errors is null or { Count:0 },"GraphQL authorized query executes");
var mutationRequest=OperationRequestBuilder.New().SetDocument("mutation { createPhanCongCa(input:{maNhanVien:\"000002\",maCa:\"LT1\",ngayLamViec:\"2026-10-03T00:00:00Z\",gioBatDau:\"PT6H\",gioKetThuc:\"PT14H\"}) { isResults message data { id } } }").SetUser(principal).Build();
var mutationResult=(await executor.ExecuteAsync(mutationRequest)).ExpectOperationResult();
Check(mutationResult.Errors is null or { Count:0 },"GraphQL authorized mutation executes: "+string.Join("; ",mutationResult.Errors?.Select(x=>x.Message)??[]));
var weeklyApprovalRequest=OperationRequestBuilder.New().SetDocument("mutation { duyetPhanCongCaTheoTuan(ngayBatDauTuan:\"2026-10-05T00:00:00Z\",maBoPhan:\"01\") { isResults message data } }").SetUser(principal).Build();
var weeklyApprovalResult=(await executor.ExecuteAsync(weeklyApprovalRequest)).ExpectOperationResult();
Check(weeklyApprovalResult.Errors is null or { Count:0 } && (calls[^1]=="ApproveWeeklySchedulesAsync"),"GraphQL weekly schedule approval executes");
var customMutation=OperationRequestBuilder.New().SetDocument("mutation { createPhanCongCa(input:{maBoPhan:\"01\",maChucVu:\"CV01\",maNhanVien:\"000002\",maCa:\"LT1\",ngayLamViec:\"2026-10-03T00:00:00Z\",gioBatDau:\"PT22H\",gioKetThuc:\"PT6H\"}) { isResults message data { id } } }").SetUser(principal).Build();
var customMutationResult=(await executor.ExecuteAsync(customMutation)).ExpectOperationResult();
Check(customMutationResult.Errors is null or { Count:0 } && individualInput!.GioBatDau==TimeSpan.FromHours(22) && individualInput!.GioKetThuc==TimeSpan.FromHours(6),"GraphQL frontend Duration inputs execute for any shift code");
Check(individualInput?.MaBoPhan=="01" && individualInput.MaChucVu=="CV01", "GraphQL individual assignment accepts department and position");
var updateMutation=OperationRequestBuilder.New().SetDocument("mutation { updatePhanCongCa(input:{id:42,maNhanVien:\"000002\",maCa:\"LT1\",ngayLamViec:\"2026-10-03T00:00:00Z\",gioBatDau:\"PT22H\",gioKetThuc:\"PT6H\",toanCa:true,maLoaiNghiPhep:\"NP001\"}) { isResults message data { id toanCa maLoaiNghiPhep } } }").SetUser(principal).Build();
var updateMutationResult=(await executor.ExecuteAsync(updateMutation)).ExpectOperationResult();
Check(updateMutationResult.Errors is null or { Count:0 } && (bool?)assignArgs![14]==true && (string?)assignArgs[15]=="NP001","GraphQL update passes leave fields to assignment writer");
var rowBulkMutation=OperationRequestBuilder.New().SetDocument("mutation { createPhanCongHangLoat(input:{danhSachPhanCong:[{ngayLamViec:\"2026-10-03T00:00:00Z\",maNhanVien:\"000001\",maCa:\"LT1\",maBoPhan:\"01\",maChucVu:\"CV01\",thoiGianBatDau:\"2026-10-03T06:00:00Z\",thoiGianKetThuc:\"2026-10-03T14:00:00Z\",trangThai:\"2\",nguonPhanCong:\"1\"},{ngayLamViec:\"2026-10-03T00:00:00Z\",maNhanVien:\"000002\",maCa:\"LT3\",maBoPhan:\"01\",maChucVu:\"CV01\",thoiGianBatDau:\"2026-10-03T22:00:00Z\",thoiGianKetThuc:\"2026-10-04T06:00:00Z\",trangThai:\"2\",nguonPhanCong:\"2\"}]}) { isResults message data { tongSo thanhCong thatBai } } }").SetUser(principal).Build();
var rowBulkMutationResult=(await executor.ExecuteAsync(rowBulkMutation)).ExpectOperationResult();
Check(rowBulkMutationResult.Errors is null or { Count:0 } && ((string?)rowAssignArgs![0])?.Contains("LT3") == true,"GraphQL bulk mutation accepts individual rotating-shift rows");
var adminMutation=OperationRequestBuilder.New().SetDocument("mutation { createLichHanhChinh(thang:10,nam:2026) { isResults message data { tongSo thanhCong thatBai } } }").SetUser(principal).Build();
var adminMutationResult=(await executor.ExecuteAsync(adminMutation)).ExpectOperationResult();
Check(adminMutationResult.Errors is null or { Count:0 } && administrativeArgs?[0] is int adminMonth && adminMonth==10
  && administrativeArgs[1] is int adminYear && adminYear==2026,"GraphQL administrative month mutation executes");
var createShiftMutation=OperationRequestBuilder.New().SetDocument("mutation { createCaLamViec(input:{maCa:\"NEW01\",tenCa:\"New shift\",loaiHinhLamViec:\"C\",loaiCa:\"D\",quaNgay:false,tinhCaDem:false,choPhepOT:false,tinhNgayLe:false,isActive:true}) { isResults data { maCa } } }").SetUser(principal).Build();
Check((await executor.ExecuteAsync(createShiftMutation)).ExpectOperationResult().Errors is null or { Count:0 },"GraphQL create shift executes");
var anonymous=OperationRequestBuilder.New().SetDocument("{ caLamViec { isResults } }").SetUser(new ClaimsPrincipal(new ClaimsIdentity())).Build();
Check((await executor.ExecuteAsync(anonymous)).ExpectOperationResult().Errors is { Count:>0 },"GraphQL anonymous request denied");
Check(System.Text.RegularExpressions.Regex.IsMatch(schema,"data: Boolean\\r?\\n") && System.Text.RegularExpressions.Regex.IsMatch(schema,"data: Int\\r?\\n"),"mutation failure data is nullable");
var embeddedWeeklyApprovalSql=LoadQuery.SqlLoadQuery("HrmsApi.Sql.XepCa.XepCa_ApproveWeeklySchedules.sql");
Check(embeddedWeeklyApprovalSql.Contains("pc.NgayLamViec >= @TuNgay AND pc.NgayLamViec < @DenNgay")
  && embeddedWeeklyApprovalSql.Contains("SET IsLocked = 1") && embeddedWeeklyApprovalSql.Contains("ca.LoaiHinhLamViec = '1'")
  && embeddedWeeklyApprovalSql.Contains("ca.KyHieuCa = 'D'") && embeddedWeeklyApprovalSql.Contains("pc.TrangThai <> '5'"),
  "embedded weekly approval SQL locks active non-administrative schedules only");
File.WriteAllText(Path.Combine(Directory.GetCurrentDirectory(),"Docs","XepCa.graphql"),schema);
if(args.Contains("--individual-checks")) { Console.WriteLine("ALL INDIVIDUAL SERVICE AND GRAPHQL CHECKS PASSED"); return; }
foreach(var op in new[] { "GetCaLamViec","SaveCaLamViec","DeleteCaLamViec","GetPhanCongCa","Assign","AssignRows","AssignAdministrativeMonth","GetEmployees","GetTemplates","SaveTemplate","DeleteTemplate","ChangeScheduleStatus","LockSchedules","ApproveWeeklySchedules","CreateSwap","ApproveSwap","ChangeSwapStatus","GetSwapRequests" }) Check(LoadQuery.SqlLoadQuery($"HrmsApi.Sql.XepCa.XepCa_{op}.sql").Length>0,"embedded SQL "+op);
var weeklyApprovalSql=LoadQuery.SqlLoadQuery("HrmsApi.Sql.XepCa.XepCa_ApproveWeeklySchedules.sql");
Check(weeklyApprovalSql.Contains("pc.NgayLamViec >= @TuNgay AND pc.NgayLamViec < @DenNgay")
  && weeklyApprovalSql.Contains("SET IsLocked = 1") && weeklyApprovalSql.Contains("ca.LoaiHinhLamViec = '1'")
  && weeklyApprovalSql.Contains("ca.KyHieuCa = 'D'") && weeklyApprovalSql.Contains("pc.TrangThai <> '5'"),
  "weekly approval locks non-administrative active schedules only");
Check(LoadQuery.SqlLoadQuery("HrmsApi.Sql.XepCa.XepCa_GetPhanCongCa.sql").Contains("pc.NgayLamViec BETWEEN @TuNgay AND @DenNgay"),"bounded date filter preserves current inclusive contract");
var assignSql=LoadQuery.SqlLoadQuery("HrmsApi.Sql.XepCa.XepCa_Assign.sql");
Check(assignSql.Contains("ToanCa=@ToanCa") && assignSql.Contains("MaLoaiNghiPhep=@MaLoaiNghiPhep"),"assignment SQL updates both leave fields");
var adminSql=LoadQuery.SqlLoadQuery("HrmsApi.Sql.XepCa.XepCa_AssignAdministrativeMonth.sql");
Check(adminSql.Contains("OUTPUT INSERTED.Id") && adminSql.Contains("@Start,@End")
    && !adminSql.Contains("#Rows") && !adminSql.Contains("CASE WHEN"),"administrative SQL only inserts calculated values");
var scheduleType=typeof(PhanCongCaDto);
Check(scheduleType.GetProperty("ThoiGianBatDau")?.PropertyType==typeof(DateTime)
    && scheduleType.GetProperty("ThoiGianKetThuc")?.PropertyType==typeof(DateTime)
    && scheduleType.GetProperty("NgayBatDau")==null && scheduleType.GetProperty("GioKetThuc")==null,
    "schedule DTO exposes two timestamps instead of four legacy fields");
Check(schema.Contains("thoiGianBatDau: DateTime!") && schema.Contains("thoiGianKetThuc: DateTime!"),
    "GraphQL exposes canonical assignment timestamps");
foreach(var operation in new[] { "Assign", "AssignRows", "ApproveSwap", "GetSchedule", "GetPhanCongCa" })
{
    var sql=LoadQuery.SqlLoadQuery($"HrmsApi.Sql.XepCa.XepCa_{operation}.sql");
    Check(!System.Text.RegularExpressions.Regex.IsMatch(sql,@"\bpc\.(?:NgayBatDau|GioBatDau|NgayKetThuc|GioKetThuc)\b")
        && sql.Contains("ThoiGianBatDau") && sql.Contains("ThoiGianKetThuc"),
        "migrated schedule SQL "+operation);
}
var graphSwapFixture = new SwapSpecChecks.Fixture(true,false);
var graphServices = new ServiceCollection(); graphServices.AddLogging(); graphServices.AddAuthorization();
graphServices.AddSingleton<IXepCaServices>(graphSwapFixture.Service);
graphServices.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
    .AddTypeExtension<XepCaQueries>().AddTypeExtension<XepCaMutations>().AddAuthorization();
await using var graphProvider=graphServices.BuildServiceProvider();
var graphExecutor=await graphProvider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var graphRequest=OperationRequestBuilder.New().SetDocument("mutation { doiCa(idCaYeuCauDoi:101,idCaDuocDoi:202,lyDoDoiCa:\"test\") { isResults message data { id nguoiDuyet truocDoi { id } sauDoi { id } } } }").SetUser(principal).Build();
var graphResult=(await graphExecutor.ExecuteAsync(graphRequest)).ExpectOperationResult();
Check(graphResult.Errors is null or { Count:0 } && graphSwapFixture.Uow.Commits==1,"GraphQL DoiCa executes new validation and snapshots");
await SwapSpecChecks.Run();
Console.WriteLine("ALL XEPCA CHECKS PASSED");
public class Stub : DispatchProxy { public Func<string,object?[],object?> Handler=null!; protected override object? Invoke(MethodInfo? m,object?[]? a)=>Handler(m!.Name,a!); }
public sealed class FakeUow : IUnitOfWorks { public int Commits,Rollbacks; public SqlConnection? Connection=>null; public SqlTransaction? Transaction=>null; public Task BeginTransactionAsync()=>Task.CompletedTask; public Task CommitAsync(){Commits++;return Task.CompletedTask;} public Task RollbackAsync(){Rollbacks++;return Task.CompletedTask;} }










