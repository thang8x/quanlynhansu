using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories.XepCa;
using Microsoft.Data.SqlClient;

public static class IndividualAssignmentSqlChecks
{
    public static async Task Run(XepCaData data, SqlConnection connection, TempUow uow)
    {
        async Task Exec(string sql)
        {
            await using var command = new SqlCommand(sql, connection);
            await command.ExecuteNonQueryAsync();
        }
        void Check(bool valid, string label)
        {
            if (!valid) throw new Exception(label);
            Console.WriteLine("PASS SQL INDIVIDUAL " + label);
        }
        var monday = new DateTime(2026, 10, 19);
        async Task<PhanCongCaDto> Create(string employee, DateTime date, string shift = "LT1")
        {
            var id = await data.CreateIndividualAssignmentAsync(new()
            {
                MaNhanVien = employee, NgayLamViec = date, MaCa = shift,
                MaBoPhan = "01", MaChucVu = "CV01",
                GioBatDau = TimeSpan.FromHours(6), GioKetThuc = TimeSpan.FromHours(14)
            }, "individual-tester", "1", uow);
            return (await data.GetScheduleAsync(id, date, uow))!;
        }
        await Exec("""
            DELETE #PhanCongCa; DELETE #NhuCauDinhBien;
            UPDATE #NhanVien SET TrangThaiNhanVien='1',NgayNghiViec=NULL;
            UPDATE #NhanVienCongViec SET MaBoPhan='01',MaChucVu='CV01',IsActive=1;
            UPDATE #CaLamViec SET IsActive=1 WHERE MaCa='LT1';
            INSERT #NhuCauDinhBien(MaPhongBan,MaCa,ThuTrongTuan,SoLuongToiThieu,SoLuongToiDa)
            VALUES('01','LT1',1,1,1);
            """);
        var first = await Create("000001", monday);
        Check(first.TrangThai == "1" && first.NguonPhanCong == "M" && first.IsLocked
            && first.ToanCa && first.HeSoCa == 1 && first.GioCongChuan == 8
            && first.MaBoPhan == "01" && first.MaChucVu == "CV01", "below maximum stores single manual assignment with defaults");
        Check((await Create("000002", monday)).TrangThai == "2", "at maximum still inserts as supplementary shift");
        Check((await Create("000003", monday)).TrangThai == "2", "above maximum still inserts as supplementary shift");
        Check((await Create("000001", monday.AddDays(1))).TrangThai == "1", "missing demand uses default status");
        await Exec("""
            INSERT #NhuCauDinhBien(MaPhongBan,MaCa,NgayApDung,SoLuongToiThieu,SoLuongToiDa)
            VALUES('01','LT1','20261019',1,4);
            """);
        Check((await Create("000004", monday)).TrangThai == "1", "exact date overrides lower recurring maximum");
        // Four more work days make six distinct days (Mon-Sat) for employee 1.
        for (int day = 2; day < 6; day++) await Create("000001", monday.AddDays(day));
        bool rejected = false;
        try { await Create("000001", monday.AddDays(6)); }
        catch (SqlException ex) when (ex.Number == 51000 && ex.Message == "XEPCA_ROTATION_WEEK_LIMIT") { rejected = true; }
        Check(rejected, "seventh work day is rejected");
        Check((await Create("000001", monday.AddDays(7))).TrangThai == "1", "next Monday starts a separate work week");
        await Exec("UPDATE #PhanCongCa SET TrangThai='5' WHERE MaNhanVien='000001' AND NgayLamViec='20261024';");
        Check((await Create("000001", monday.AddDays(6))).TrangThai == "1", "cancelled work day does not count toward six-day limit");
    }
}
