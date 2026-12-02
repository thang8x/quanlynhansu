using System.Data;
using System.Security.Claims;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class SwapSqlChecks
{
    public static async Task Run(IXepCaData data,SqlConnection connection,TempUow uow)
    {
        var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext {
            User=new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim("MaNhanVien","000099") },"test")) } };
        var service=new XepCaServices(data,NullLogger<XepCaServices>.Instance,uow,context,new ConfigurationBuilder().Build());
        async Task Exec(string sql)
        {
            await using var cmd=new SqlCommand(sql,connection);
            await cmd.ExecuteNonQueryAsync();
        }
        async Task<int> Count(string sql)
        {
            await using var cmd=new SqlCommand(sql,connection);
            return (int)(await cmd.ExecuteScalarAsync())!;
        }
        async Task Seed(SwapSpecChecks.Fixture fixture)
        {
            await Exec("DELETE #PhanCongCa; DELETE #YeuCauDoiCa; DELETE #NhuCauDinhBien; DELETE #NhanVienNghiPhep;");
            foreach (var row in fixture.Rows)
            {
                await using var cmd=new SqlCommand("""
                    INSERT #PhanCongCa (Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,
                      TrangThai,NguonPhanCong,IsLocked,ToanCa,GioCongChuan,HeSoCa,CreatedAt,CreatedBy)
                    VALUES (@Id,@Date,@Employee,@Shift,@Department,@Position,@Start,@End,@Status,'1',@Locked,@Full,8,1,SYSDATETIME(),'original');
                    """,connection);
                cmd.Parameters.AddWithValue("@Id",row.Id); cmd.Parameters.AddWithValue("@Date",row.NgayLamViec);
                cmd.Parameters.AddWithValue("@Employee",row.MaNhanVien); cmd.Parameters.AddWithValue("@Shift",row.MaCa);
                cmd.Parameters.AddWithValue("@Department",row.MaBoPhan!); cmd.Parameters.AddWithValue("@Position",row.MaChucVu!);
                cmd.Parameters.AddWithValue("@Start",row.ThoiGianBatDau); cmd.Parameters.AddWithValue("@End",row.ThoiGianKetThuc);
                cmd.Parameters.AddWithValue("@Status",row.TrangThai); cmd.Parameters.AddWithValue("@Locked",row.IsLocked);
                cmd.Parameters.AddWithValue("@Full",(object?)row.ToanCa ?? DBNull.Value);
                await cmd.ExecuteNonQueryAsync();
            }
            foreach (var demand in fixture.Demands)
            {
                await using var cmd=new SqlCommand("INSERT #NhuCauDinhBien (MaPhongBan,MaCa,ThuTrongTuan,SoLuongToiThieu,SoLuongToiDa) VALUES (@Department,@Shift,@Day,@Min,@Max)",connection);
                cmd.Parameters.AddWithValue("@Department",demand.MaPhongBan); cmd.Parameters.AddWithValue("@Shift",demand.MaCa);
                cmd.Parameters.AddWithValue("@Day",demand.ThuTrongTuan!); cmd.Parameters.AddWithValue("@Min",demand.SoLuongToiThieu);
                cmd.Parameters.AddWithValue("@Max",demand.SoLuongToiDa); await cmd.ExecuteNonQueryAsync();
            }
        }
        foreach (var setup in new[] { (Day:true,Shift:false),(Day:false,Shift:true),(Day:false,Shift:false) })
        {
            await Seed(new SwapSpecChecks.Fixture(setup.Day,setup.Shift));
            var result=await service.DoiCaAsync(101,202,"test");
            SwapSpecChecks.Check(result.IsResults,"SQL valid date/shift matrix: " + result.Message);
            SwapSpecChecks.Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE Id=101 AND IsLocked=1 AND MaChucVu='CV01' AND NguonPhanCong='S'")==1,"SQL preserves employee organization and lock");
            SwapSpecChecks.Check(result.Data?.NguoiDuyet?.Trim()=="000099" && result.Data.NgayDuyet.HasValue,"SQL execution actor/time audit");
        }
        await Seed(new SwapSpecChecks.Fixture(true,true));
        SwapSpecChecks.Check((await service.DoiCaAsync(101,202,"test")).Message==DoiCaConstants.SameDateSameShift,"SQL no-op rejected");
        var half=new SwapSpecChecks.Fixture(); half.B.ToanCa=null;
        await Seed(half);
        SwapSpecChecks.Check((await service.DoiCaAsync(101,202,"test")).Message==DoiCaConstants.HalfShift,"SQL NULL ToanCa preserved by mapping");
        await Seed(new SwapSpecChecks.Fixture());
        await Exec("ALTER TABLE #YeuCauDoiCa ADD CONSTRAINT CK_SwapHistoryFailure CHECK (TrangThai <> '2');");
        var failed=await service.DoiCaAsync(101,202,"rollback test");
        SwapSpecChecks.Check(!failed.IsResults,"SQL insert failure rejected");
        SwapSpecChecks.Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE (Id=101 AND NgayLamViec='20261006' AND MaCa='LT1') OR (Id=202 AND NgayLamViec='20261007' AND MaCa='LT3')")==2,"SQL history failure rolls back both updates");
        await Exec("ALTER TABLE #YeuCauDoiCa DROP CONSTRAINT CK_SwapHistoryFailure;");
        var month=new SwapSpecChecks.Fixture(dateA:new(2026,10,31),dateB:new(2026,11,1));
        await Seed(month);
        var monthResult=await service.DoiCaAsync(101,202,"month boundary");
        SwapSpecChecks.Check(monthResult.IsResults && monthResult.Data?.NgayLamViec.Month==11,"SQL month-boundary date update");
        var overnight=new SwapSpecChecks.Fixture(); overnight.B.ThoiGianBatDau=overnight.B.NgayLamViec.AddHours(22);
        overnight.B.ThoiGianKetThuc=overnight.B.NgayLamViec.AddDays(1).AddHours(9);
        await Seed(overnight);
        SwapSpecChecks.Check((await service.DoiCaAsync(101,202,"overnight")).Message==DoiCaConstants.ShiftOverlap,"SQL overnight collision");
        var cross=new SwapSpecChecks.Fixture(dateA:new(2026,10,6),dateB:new(2026,10,13));
        cross.Rows.RemoveAll(r=>r.Id!=101 && r.MaNhanVien=="000001" && r.NgayLamViec==new DateTime(2026,10,5));
        await Seed(cross);
        SwapSpecChecks.Check((await service.DoiCaAsync(101,202,"cross week")).Message==DoiCaConstants.MinWorkDays,"SQL cross-week workday validation");
        await Seed(new SwapSpecChecks.Fixture());

        await Exec("UPDATE #PhanCongCa SET UpdatedAt='20261001' WHERE Id=101;");
        var stale=await service.DoiCaAsync(101,202,"stale",new DateTime(2026,10,2));
        SwapSpecChecks.Check(stale.Message==DoiCaConstants.ConcurrentModification,"SQL stale client version rejected");
        Console.WriteLine("ALL SWAP SPEC SQL CHECKS PASSED");
    }
}

