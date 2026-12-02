using System.Security.Claims;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class RotationSqlChecks
{
    public static async Task Run(XepCaData data,SqlConnection connection,TempUow uow)
    {
        void Check(bool valid,string label)
        {
            if(!valid)throw new Exception(label);
            Console.WriteLine("PASS SQL ROTATION "+label);
        }
        async Task Exec(string sql)
        {
            await using var command=new SqlCommand(sql,connection);
            await command.ExecuteNonQueryAsync();
        }
        async Task<int> Count(string sql)
        {
            await using var command=new SqlCommand(sql,connection);
            return (int)(await command.ExecuteScalarAsync())!;
        }
        await Exec("""
            DELETE #PhanCongCa;
            CREATE TABLE #NhuCauDinhBien(Id int IDENTITY PRIMARY KEY,MaPhongBan char(2),MaCa varchar(5),NgayApDung date NULL,ThuTrongTuan int NULL,SoLuongToiThieu int,SoLuongToiDa int);
            CREATE TABLE #CaCoDinhNhanVien(Id int IDENTITY PRIMARY KEY,MaNhanVien char(6),MaCa char(5),NgayBatDau date,NgayKetThuc date NULL,NhanVienThayTheUuTienId char(6) NULL,TrangThai bit NULL);
            UPDATE #NhanVien SET TrangThaiNhanVien='1',NgayNghiViec=NULL;
            UPDATE #NhanVien SET TrangThaiNhanVien='0' WHERE MaNhanVien>'000007';
            UPDATE #CaLamViec SET GioBatDau='06:00',GioKetThuc='14:00',QuaNgay=0 WHERE MaCa='LT1';
            UPDATE #CaLamViec SET GioBatDau='22:00',GioKetThuc='06:00',QuaNgay=1 WHERE MaCa='LT3';
            INSERT #CaCoDinhNhanVien(MaNhanVien,MaCa,NgayBatDau,NhanVienThayTheUuTienId,TrangThai)
            VALUES('000001','LT3','20261012','000002',1);
            DECLARE @Day int=0;
            WHILE @Day<7 BEGIN
                INSERT #NhuCauDinhBien(MaPhongBan,MaCa,ThuTrongTuan,SoLuongToiThieu,SoLuongToiDa)
                VALUES('01','LT1',@Day,5,5),('01','LT3',@Day,1,1);
                SET @Day+=1;
            END;
            """);
        var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext
        {
            User=new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,"rotation-tester")],"test"))
        } };
        var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> { ["XepCa:ActiveEmployeeStatus"]="1" }).Build();
        var service=new XepCaServices(data,NullLogger<XepCaServices>.Instance,uow,context,config,new RotationTestClock { UtcNow=new DateTimeOffset(2026,10,5,0,0,0,TimeSpan.Zero) });
        var input=new LichXoayCaInput { MaBoPhan="01",TuNgay=new(2026,10,12),DenNgay=new(2026,10,18) };
        var generated=await service.CreateLichXoayCaAsync(input);
        Check(generated.IsResults && generated.Data?.SoCaLamViec==42 && generated.Data.SoPhanCong==49 && generated.Data.DuDinhBien && generated.Data.TatCaNhanVienDuSauNgay,
            "weekly generation persists all 42 assignments: "+generated.Message);
        Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE TrangThai='A' AND NguonPhanCong='A' AND IsLocked=1 AND GioCongChuan=8 AND HeSoCa=1 AND CreatedBy='rotation-tester';")==42,
            "new schema defaults and audit are stored explicitly");
        Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaNhanVien='000001' AND MaNhanVienThaThe IS NULL AND MaCa='LT3';")==6
            && await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaNhanVien='000002' AND MaNhanVienThaThe='000001' AND MaCa='LT3';")==1,
            "fixed night owner has six actual shifts and one preferred replacement");
        Check(await Count("SELECT COUNT(*) FROM (SELECT MaNhanVien Worker,COUNT(*) Total FROM #PhanCongCa WHERE MaCa<>'DO000' GROUP BY MaNhanVien) q WHERE Total=6;")==7,
            "six shifts counted for the actual worker, not just the owner");
        var fetched=await data.GetPhanCongCaAsync(input.TuNgay,input.DenNgay.AddDays(1),"01",null,"A");
        Check(fetched.Count==49 && fetched.All(r=>r.NguonPhanCong=="A" && r.GioCongChuan==(r.MaCa=="DO000"?0:8) && r.HeSoCa==1 && r.IsLocked),
            "existing calendar reader supports char A source and new schema fields");
        Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaCa='DO000' AND GioCongChuan=0 AND ThoiGianBatDau=CONVERT(datetime,NgayLamViec) AND ThoiGianKetThuc=CONVERT(datetime,NgayLamViec);")==7,
            "seven persisted DO000 rows have zero hours and midnight timestamps");
        Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaNhanVien='000001' AND MaCa='DO000';")==1,
            "fixed owner has their own DO000 row while the substitute owns the work row");
        var repeated=await service.CreateLichXoayCaAsync(input);
        Check(repeated.IsResults && repeated.Data?.SoPhanCong==0 && await Count("SELECT COUNT(*) FROM #PhanCongCa;")==49,
            "repeat click preserves existing locked schedules");
        await Exec("DELETE #PhanCongCa;UPDATE #NhanVien SET TrangThaiNhanVien='0' WHERE MaNhanVien>'000003';DELETE #CaCoDinhNhanVien;DELETE #NhuCauDinhBien WHERE MaCa='LT3';UPDATE #NhuCauDinhBien SET SoLuongToiThieu=3,SoLuongToiDa=3;");
        var partial=await service.CreateLichXoayCaAsync(input);
        Check(partial.IsResults && partial.Data?.SoCaLamViec==18 && partial.Data.SoPhanCong==21 && !partial.Data.DuDinhBien
            && partial.Data.TatCaNhanVienDuSauNgay && await Count("SELECT COUNT(*) FROM #PhanCongCa;")==21,
            "staffing deficit commits 18 safe assignments with shortage details");
        await Exec("DELETE #PhanCongCa;ALTER TABLE #PhanCongCa ADD CONSTRAINT CK_RotationSaveFailure CHECK(TrangThai<>'A');");
        var failed=await service.CreateLichXoayCaAsync(input);
        Check(!failed.IsResults && await Count("SELECT COUNT(*) FROM #PhanCongCa;")==0,
            "database write failure rolls back every generated assignment");
        await Exec("ALTER TABLE #PhanCongCa DROP CONSTRAINT CK_RotationSaveFailure;");
        foreach(var gap in new[] {59,60})
        {
            var date=input.TuNgay.ToDateTime(TimeOnly.MinValue);
            var oldEnd=date.AddHours(8).AddMinutes(-gap);
            await Exec($"DELETE #PhanCongCa;INSERT #PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,ThoiGianBatDau,ThoiGianKetThuc,TrangThai) VALUES(-1,'20261011','000001','LT3','2026-10-11T22:00:00','{oldEnd:yyyy-MM-ddTHH:mm:ss}','A');");
            var candidate=new List<LichXoayCaRowDto> { new() { NgayLamViec=date,MaNhanVien="000001",MaCa="LT1",MaBoPhan="01",ThoiGianBatDau=date.AddHours(8),ThoiGianKetThuc=date.AddHours(16) } };
            await uow.BeginTransactionAsync();
            bool rejected=false;
            try
            {
                await data.SaveRotationAsync(System.Text.Json.JsonSerializer.Serialize(candidate),"01","tester",uow);
                await uow.CommitAsync();
            }
            catch(SqlException ex) { await uow.RollbackAsync();rejected=ex.Message.Contains("XEPCA_ROTATION_EXISTING_CONFLICT"); }
            Check(gap==59 ? rejected : !rejected,"SQL enforces exact "+gap+"-minute boundary against existing work");
        }
        await Exec("DELETE #PhanCongCa;");
        var invalidBatch=new List<LichXoayCaRowDto>
        {
            new() { NgayLamViec=input.TuNgay.ToDateTime(TimeOnly.MinValue),MaNhanVien="000001",MaCa="LT3",MaBoPhan="01",ThoiGianBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddHours(22),ThoiGianKetThuc=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(1).AddHours(7).AddMinutes(1) },
            new() { NgayLamViec=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(1),MaNhanVien="000001",MaCa="LT1",MaBoPhan="01",ThoiGianBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(1).AddHours(8),ThoiGianKetThuc=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(1).AddHours(16) }
        };
        await uow.BeginTransactionAsync();
        bool rejectedBatch=false;
        try { await data.SaveRotationAsync(System.Text.Json.JsonSerializer.Serialize(invalidBatch),"01","tester",uow);await uow.CommitAsync(); }
        catch(SqlException ex) { await uow.RollbackAsync();rejectedBatch=ex.Message.Contains("XEPCA_ROTATION_REST_CONFLICT"); }
        Check(rejectedBatch && await Count("SELECT COUNT(*) FROM #PhanCongCa;")==0,"SQL rejects insufficient rest inside the new batch atomically");
        await Exec("""
            DELETE #PhanCongCa;
            UPDATE #NhanVien SET TrangThaiNhanVien='0' WHERE MaNhanVien>'000001';
            DELETE #CaCoDinhNhanVien;
            UPDATE #NhuCauDinhBien SET MaCa='A2',SoLuongToiThieu=1,SoLuongToiDa=1;
            INSERT #NhuCauDinhBien(MaPhongBan,MaCa,NgayApDung,SoLuongToiThieu,SoLuongToiDa) VALUES('01','A2','20261025',0,0);
            INSERT #CaLamViec(MaCa,TenCa,LoaiHinhLamViec,LoaiCa,GioBatDau,GioKetThuc,QuaNgay,IsActive)
            VALUES('A2','Afternoon','C','A','14:00','22:00',1,1);
            """);
        var afternoonWeek=await service.CreateLichXoayCaAsync(new() { MaBoPhan="01",TuNgay=new(2026,10,19),DenNgay=new(2026,10,25) });
        Check(afternoonWeek.IsResults && afternoonWeek.Data?.SoCaLamViec==6
            && await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaCa='A2' AND NgayLamViec='20261019' AND ThoiGianBatDau='2026-10-19T14:00:00' AND ThoiGianKetThuc='2026-10-19T22:00:00';")==1,
            "A2 persists exactly 2026-10-19 14:00 through 22:00 despite input time and stale QuaNgay flag");
        Check(await Count("SELECT COUNT(*) FROM #PhanCongCa WHERE MaCa='A2' AND CONVERT(date,ThoiGianBatDau)=NgayLamViec AND CONVERT(date,ThoiGianKetThuc)=NgayLamViec AND CONVERT(time,ThoiGianBatDau)='14:00' AND CONVERT(time,ThoiGianKetThuc)='22:00';")==6,
            "all persisted A2 timestamps retain the same work date and shift clocks");


    }
}
