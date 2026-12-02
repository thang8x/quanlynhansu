using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories.XepCa;
using Microsoft.Data.SqlClient;

public static class LeaveSqlChecks
{
 public static async Task Run(IXepCaData data, SqlConnection connection, TempUow uow)
 {
  async Task Exec(string sql) { await using var cmd=new SqlCommand(sql,connection); await cmd.ExecuteNonQueryAsync(); }
  async Task<int> Count(string sql) { await using var cmd=new SqlCommand(sql,connection); return (int)(await cmd.ExecuteScalarAsync())!; }
  void Check(bool ok,string name) { if(!ok)throw new Exception(name);Console.WriteLine("PASS SQL "+name); }
  var day=new DateTime(2026,9,2);
  await Exec("DELETE #PhanCongCa; DELETE #NhanVienNghiPhep; INSERT #PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,ThoiGianBatDau,ThoiGianKetThuc,TrangThai,IsLocked,ToanCa) VALUES (9001,'20260902','000001','AD001','20260902 06:00','20260902 14:00','2',1,0),(9002,'20260903','000001','AD001','20260903 06:00','20260903 14:00','2',1,0);");
  var leave=new NhanVienNghiPhepDto { MaNhanVien="000001",NgayDangKyLichNghi=day,TuNgay=day,DenNgay=day.AddDays(2),LyDoNghi="test",LoaiNghiPhep="NP001",SoNgayNghi=2 };
  var first=new PhanCongCaDto { Id=9001,NgayLamViec=day,MaNhanVien="000001",ToanCa=true,ThoiGianBatDau=day,ThoiGianKetThuc=day };
  var second=new PhanCongCaDto { Id=9999,NgayLamViec=day.AddDays(1),MaNhanVien="000001",ToanCa=true,ThoiGianBatDau=day.AddDays(1),ThoiGianKetThuc=day.AddDays(1) };
  await uow.BeginTransactionAsync();
  try {
   Check(await data.InsertLeaveAsync(leave,"tester",day,uow)>0,"leave identity generated");
   Check(await data.UpdateLeaveScheduleAsync(first,"NP001","tester",day,uow)==1,"locked schedule accepts leave update");
   Check(await data.UpdateLeaveScheduleAsync(second,"NP001","tester",day,uow)==0,"missing second schedule causes conflict");
  } finally { await uow.RollbackAsync(); }
  Check(await Count("SELECT COUNT(*) FROM #NhanVienNghiPhep")==0 && await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaLoaiNghiPhep IS NOT NULL")==0,"rollback removes insert and first update");
  await uow.BeginTransactionAsync();
  try {
   leave.DenNgay=day.AddDays(1);leave.SoNgayNghi=1;
   Check(await data.InsertLeaveAsync(leave,"tester",day,uow)>0,"leave insert");
   Check(await data.UpdateLeaveScheduleAsync(first,"NP001","tester",day,uow)==1,"leave update");
   Check(await data.LeaveOverlapsAsync(new(){MaNhanVien="000001",TuNgay=day.AddHours(10),DenNgay=day.AddHours(14)},uow),"overlap query");
   await uow.CommitAsync();
  } catch { await uow.RollbackAsync();throw; }
  Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE Id=9001 AND MaCa='AD001' AND GioCongChuan=8 AND TrangThai='2' AND IsLocked=1 AND ToanCa=1 AND ThoiGianBatDau='20260902' AND ThoiGianKetThuc='20260902'")==1,"full leave preserves original shift metadata");
  Check(await Count("SELECT COUNT(*) FROM #NhanVienNghiPhep WHERE TinhTrang='A' AND SoNgayNghi=1 AND UpdatedAt IS NULL AND UpdatedBy IS NULL")==1,"accepted leave leaves inverted audit columns null");
  await Exec("DELETE #PhanCongCa; DELETE #NhanVienNghiPhep;");
 }
}
