using System.Data;
using System.Reflection;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

public static class AdministrativeTimeChecks
{
 public static async Task Run()
 {
  int passed=0;
  void Check(bool ok,string message) { if(!ok)throw new Exception(message);passed++;Console.WriteLine("PASS "+message); }
  var employees=new List<AdministrativeEmployeeRow> { new() { JobId=1,MaNhanVien="000001",MaBoPhan="01",TrangThaiNhanVien="1" } };
  var shift=new CaLamViecDto { MaCa="01DAI",KyHieuCa="D",LoaiHinhLamViec="1",MaBoPhan="01",IsActive=true,GioBatDau=TimeSpan.FromHours(8),GioKetThuc=TimeSpan.FromHours(17) };
  var shifts=new List<CaLamViecDto> { new() { MaCa="00001",KyHieuCa="A",LoaiHinhLamViec="1",MaBoPhan="01",IsActive=true,GioBatDau=TimeSpan.FromHours(1),GioKetThuc=TimeSpan.FromHours(10) },shift };
  var holidays=new List<AdministrativeHolidayRow> { new() { TuNgay=new(2026,11,2),DenNgay=new(2026,11,3) } };
  var existing=new List<PhanCongCaDto>();
  List<AdministrativeCandidate> Plan() => AdministrativeMonthPlanner.Plan(11,2026,new(2026,10,17),"1",employees,shifts,holidays,existing);
  var rows=Plan();
  Check(rows.Count==21 && rows.All(r=>r.Message.Length==0 && r.Schedule.NgayLamViec.DayOfWeek is not DayOfWeek.Saturday and not DayOfWeek.Sunday),"November weekdays");
  Check(rows.All(r=>r.Schedule.MaCa=="01DAI" && r.Schedule.ThoiGianBatDau.TimeOfDay==TimeSpan.FromHours(8) && r.Schedule.ThoiGianKetThuc.TimeOfDay==TimeSpan.FromHours(17)),"catalog D 08:00-17:00 preserved");
  Check(rows.All(r=>r.Schedule.ThoiGianBatDau.Kind==DateTimeKind.Unspecified),"wall-clock timestamps do not convert timezone");
  Check(rows[0].Schedule.MaLoaiNghiPhep=="PH000" && rows[1].Schedule.MaLoaiNghiPhep=="PH000" && rows[2].Schedule.MaLoaiNghiPhep==null,"holiday range inclusive");
  existing.Add(new(){MaNhanVien="000001",NgayLamViec=new(2026,11,2),TrangThai="2"});
  Check(Plan()[0].Message==LichHanhChinhConstants.Duplicate,"same day conflict");existing.Clear();
  existing.Add(new(){MaNhanVien="000001",NgayLamViec=new(2026,11,1),TrangThai="2",ThoiGianBatDau=new(2026,11,1,22,0,0),ThoiGianKetThuc=new(2026,11,2,9,0,0)});
  Check(Plan()[0].Message==LichHanhChinhConstants.Overlap,"overnight overlap");existing[0].TrangThai="5";
  Check(Plan()[0].Message.Length==0,"cancelled schedule ignored");existing.Clear();
  shift.GioBatDau=TimeSpan.FromHours(22);shift.GioKetThuc=TimeSpan.FromHours(6);shift.QuaNgay=true;
  rows=Plan();Check(rows[0].Schedule.ThoiGianKetThuc==new DateTime(2026,11,3,6,0,0),"overnight end date");
  shift.QuaNgay=false;Check(Plan().All(r=>r.Message==LichHanhChinhConstants.InvalidTime),"invalid time range");
  shift.GioBatDau=TimeSpan.FromHours(8);shift.GioKetThuc=TimeSpan.FromHours(17);
  employees.Add(new(){JobId=0,MaNhanVien="000001",MaBoPhan="02",TrangThaiNhanVien="1"});
  Check(Plan().Count==21,"latest current job selected once");
  employees[0].NgayNghiViec=new(2026,10,17);Check(Plan().Count==0,"resigned employee excluded");employees[0].NgayNghiViec=null;
  var db=DispatchProxy.Create<IDbHelper,LeaveStub>();var uow=new LeaveFakeUow();int insertBatches=0;
  ((LeaveStub)(object)db).Handler=(name,args)=> {
   var sql=(string)args[0]!;
   if(name=="ExecuteQueryAsync") {
    if(sql.Contains("OPENJSON(@Rows)")) {
     insertBatches++;
     var parameters=(SqlParameter[])args[2]!;
     var planned=JsonSerializer.Deserialize<List<PhanCongCaDto>>((string)parameters.Single(p=>p.ParameterName=="@Rows").Value)!;
     Check(planned.All(row=>row.MaCa=="01DAI" && row.ThoiGianBatDau.TimeOfDay==TimeSpan.FromHours(8)
      && row.ThoiGianKetThuc.TimeOfDay==TimeSpan.FromHours(17)),"ADO batch preserves calculated catalog hours");
     Check(ReferenceEquals(args[4],uow.Transaction),"batch uses caller transaction");
     return Task.FromResult(planned.Select((row,index)=>new PhanCongCaLoiDto {Id=index+1,MaNhanVien=row.MaNhanVien,NgayLamViec=row.NgayLamViec}).ToList());
    }
    if(sql.Contains("j.Id AS JobId"))return Task.FromResult(employees);
    if(sql.Contains("FROM dbo.CaLamViec"))return Task.FromResult(shifts);
    if(sql.Contains("FROM dbo.NgayLe"))return Task.FromResult(holidays);
    return Task.FromResult(existing);
   }
   throw new Exception("Unexpected per-row database call: "+name);
  };
  var saved=await new XepCaData(db,new AdoNetExecute(db,new ConfigurationBuilder().Build())).AssignAdministrativeMonthAsync(11,2026,"tester","1",uow);
  Check(saved.Count==21 && saved.All(r=>r.Id.HasValue) && insertBatches==1,"repository writes 21 planned rows in one batch");
  Console.WriteLine($"ALL {passed} ADMINISTRATIVE CHECKS PASSED");
 }
}
