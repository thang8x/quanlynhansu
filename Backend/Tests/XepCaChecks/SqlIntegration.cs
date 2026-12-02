using System.Data;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
public static class SqlIntegration
{
    public static async Task Run()
    {
        var config=new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory()).AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json",optional:true)
            .AddInMemoryCollection(new Dictionary<string,string?> { ["Database:ConnectionTimeoutSeconds"]="8",["Database:CommandTimeoutSeconds"]="30" }).Build();
        var helper=new DbHelper(config);
        await using var conn=await helper.CreateConnectionAsync(new CancellationTokenSource(TimeSpan.FromSeconds(10)).Token);
        var suffix=Guid.NewGuid().ToString("N"); var pcSequence="XepCaCheckPc_"+suffix; var swapSequence="XepCaCheckSwap_"+suffix;
        async Task Exec(string sql) { await using var cmd=new SqlCommand(sql,conn) { CommandTimeout=30 }; await cmd.ExecuteNonQueryAsync(); }
        void Check(bool ok,string name) { if(!ok) throw new Exception(name); Console.WriteLine("PASS SQL "+name); }
        try
        {
            // Only session-local fixtures and disposable sequences in tempdb are written.
            await Exec($"EXEC tempdb.sys.sp_executesql N'CREATE SEQUENCE dbo.{pcSequence} AS bigint START WITH 1'; EXEC tempdb.sys.sp_executesql N'CREATE SEQUENCE dbo.{swapSequence} AS bigint START WITH 1';");
            await Exec("""
                CREATE TABLE #BoPhan (MaBoPhan char(2) PRIMARY KEY,TenBoPhan nvarchar(100));
                CREATE TABLE #ChucVu (MaChucVu char(4) PRIMARY KEY,TenChucVu nvarchar(100));
                CREATE TABLE #NgayLe (TuNgay date NOT NULL,DenNgay date NOT NULL);
                CREATE TABLE #NhanVienNghiPhep (Id bigint IDENTITY PRIMARY KEY,MaNhanVien char(6) NOT NULL,NgayDangKyLichNghi date NOT NULL,TuNgay datetime NOT NULL,DenNgay datetime NOT NULL,LyDoNghi nvarchar(max) NOT NULL,LoaiNghiPhep char(5),SoNgayNghi numeric(5,2),TinhTrang char(1),CreatedBy nvarchar(20),CreatedAt datetime,UpdatedAt nvarchar(20),UpdatedBy datetime);
                CREATE TABLE #NhanVien (MaNhanVien char(6) PRIMARY KEY,Ho nvarchar(10),TenDem nvarchar(10),Ten nvarchar(10),TrangThaiNhanVien char(1),NgayNghiViec date);
                CREATE TABLE #NhanVienCongViec (Id bigint IDENTITY PRIMARY KEY,MaNhanVien char(6),MaBoPhan char(2),MaChucVu char(4),IsActive bit);
                CREATE TABLE #CaLamViec (MaCa char(5) PRIMARY KEY,TenCa nvarchar(100),KyHieuCa varchar(10),LoaiHinhLamViec char(1),LoaiCa char(1),GioBatDau time(0),GioKetThuc time(0),QuaNgay bit,SoGioLam decimal(5,2),SoPhutNghi int,TinhCaDem bit,ChoPhepOT bit,TinhNgayLe bit,MaBoPhan char(2),IsActive bit,CreatedAt datetime2 NOT NULL DEFAULT(SYSDATETIME()),CreatedBy varchar(50),UpdatedAt datetime2,UpdatedBy varchar(50));
                CREATE TABLE #PhanCongCa (Id bigint,NgayLamViec date,MaNhanVien char(6),MaNhanVienThaThe char(6) NULL,MaCa char(5),MaBoPhan char(2),MaChucVu char(4),GioCongChuan numeric(5,2) NOT NULL DEFAULT(8),HeSoCa numeric(3,2) NOT NULL DEFAULT(1),IsLocked bit NOT NULL DEFAULT(1),ThoiGianBatDau datetime2(0),ThoiGianKetThuc datetime2(0),TrangThai char(1),NguonPhanCong char(1),ToanCa bit NULL,MaLoaiNghiPhep char(5) NULL,GhiChu nvarchar(500),CreatedAt datetime2,CreatedBy varchar(50),UpdatedAt datetime2,UpdatedBy varchar(50),PRIMARY KEY(Id,NgayLamViec));
                CREATE UNIQUE INDEX UX_CheckPc ON #PhanCongCa(MaNhanVien,NgayLamViec) WHERE TrangThai<>'5';
                CREATE TABLE #LichLamViecMau (Id bigint IDENTITY PRIMARY KEY,MaMau varchar(20),TenMau nvarchar(100),MaBoPhan char(2),ThuTrongTuan tinyint,MaCa char(5),IsActive bit,CreatedAt datetime2,CreatedBy varchar(50),UpdatedAt datetime2,UpdatedBy varchar(50));
                CREATE UNIQUE INDEX UX_CheckTemplate ON #LichLamViecMau(MaMau,ThuTrongTuan);
                CREATE TABLE #YeuCauDoiCa (Id bigint,NgayLamViec date,NgayLamViecCu date NOT NULL,MaNhanVienYeuCau char(6),MaNhanVienDoi char(6),MaCaCu char(5),MaCaMoi char(5),LyDo nvarchar(500),TrangThai char(1),NguoiDuyet char(6),NgayDuyet datetime2,CreatedAt datetime2,CreatedBy varchar(50),UpdatedAt datetime2,UpdatedBy varchar(50),PRIMARY KEY(Id,NgayLamViec));
                INSERT #BoPhan VALUES('01','Department'),('02','Other'); INSERT #ChucVu VALUES('CV01','Position');
                INSERT #NhanVien VALUES('000001','A','','One','1',NULL),('000002','B','','Two','1',NULL),('000003','C','','Inactive','0',NULL);
                INSERT #NhanVienCongViec (MaNhanVien,MaBoPhan,MaChucVu,IsActive) VALUES('000001','01','CV01',1),('000002','01','CV01',1),('000003','01','CV01',1);
                INSERT #CaLamViec (MaCa,TenCa,KyHieuCa,LoaiHinhLamViec,LoaiCa,GioBatDau,GioKetThuc,QuaNgay,SoGioLam,SoPhutNghi,TinhCaDem,ChoPhepOT,TinhNgayLe,MaBoPhan,IsActive)
                VALUES('LT1','Morning','A','C','M','06:00','14:00',0,8,0,0,0,0,NULL,1),('LT3','Night','N','C','N','22:00','06:00',1,8,0,1,1,0,NULL,1),('OFF','Off','O','C','O','00:00','00:00',0,0,0,0,0,0,NULL,1),('STOP','Inactive','X','C','M','06:00','14:00',0,8,0,0,0,0,NULL,0),('DPT1','Dept shift','D','C','D','08:00','17:00',0,8,60,0,0,0,'01',1),('DPT2','Other dept','D','C','D','08:00','17:00',0,8,60,0,0,0,'02',1),('LEAVE','Leave','L','C','O','00:00','00:00',0,0,0,0,0,0,'-1',1);
                INSERT #CaLamViec (MaCa,TenCa,KyHieuCa,LoaiHinhLamViec,LoaiCa,GioBatDau,GioKetThuc,QuaNgay,SoGioLam,SoPhutNghi,TinhCaDem,ChoPhepOT,TinhNgayLe,MaBoPhan,IsActive)
                VALUES('AD000','Shared admin','AD','1','D','08:00','17:00',0,8,0,0,0,0,NULL,1),('AB001','Earlier department admin','AB','1','D','01:00','10:00',0,8,0,0,0,0,'01',1),('01DAI','Department admin','D','1','D','08:00','17:00',0,8,0,0,0,0,'01',1);
                """);
            var temp=new TempDb(helper,conn,pcSequence,swapSequence); var data=new XepCaData(temp,new AdoNetExecute(temp,config)); var uow=new TempUow(conn);
            async Task<T> Tx<T>(Func<Task<T>> action) { await uow.BeginTransactionAsync(); try { var value=await action();await uow.CommitAsync();return value; }catch {await uow.RollbackAsync();throw;} }
            var departmentShifts=await data.GetCaLamViecAsync("01",null,true);
            Check(departmentShifts.Any(x=>x.MaCa.Trim()=="DPT1") && departmentShifts.Any(x=>x.MaCa.Trim()=="LEAVE") && !departmentShifts.Any(x=>x.MaCa.Trim()=="DPT2"),"department query includes current, shared and -1 leave shifts");
            var leaveShifts=await data.GetCaLamViecAsync("-1",null,true);
            Check(leaveShifts.Count==1 && leaveShifts[0].MaCa.Trim()=="LEAVE","-1 query returns leave shifts only");
            var shiftInput=new CaLamViecInput { MaCa="NEW01",TenCa="Created",KyHieuCa="NEW",LoaiHinhLamViec="C",LoaiCa="D",GioBatDau=new TimeSpan(8,0,0),GioKetThuc=new TimeSpan(17,0,0),MaBoPhan="01",IsActive=true };
            Check(await Tx(()=>data.SaveCaLamViecAsync(shiftInput,true,"tester",uow))==null,"create ca lam viec");
            shiftInput.TenCa="Updated";
            Check(await Tx(()=>data.SaveCaLamViecAsync(shiftInput,false,"tester",uow))==null,"update ca lam viec");
            var savedShift=(await data.GetCaLamViecAsync("01",null,true,"NEW01")).Single();
            Check(savedShift.TenCa=="Updated" && savedShift.GioKetThuc==new TimeSpan(17,0,0),"read updated ca lam viec");
            Check(await Tx(()=>data.DeleteCaLamViecAsync("NEW01","tester",uow))==null,"soft delete ca lam viec");
            Check((await data.GetCaLamViecAsync("01",null,false,"NEW01")).Single().IsActive==false,"soft-deleted shift remains queryable as inactive");
            Task<List<PhanCongCaLoiDto>> Assign(string employees,DateTime date,int days,string? shift="LT1",string? template=null,long? id=null,TimeSpan? startTime=null,TimeSpan? endTime=null,bool? toanCa=null,string? maLoaiNghiPhep=null) =>
                Tx(()=>data.AssignAsync(employees,date,date.AddDays(days),shift,template,"01",1,null,"tester","1",id,uow,startTime,endTime,toanCa,maLoaiNghiPhep));
            var date=new DateTime(2026,10,3);
            var rows=await Assign("[\"000001\"]",date,1); Check(rows.Count==1 && rows[0].Id.HasValue && rows[0].Message=="","normal shift inserted");
            var schedule=await data.GetScheduleAsync(rows[0].Id!.Value,date,uow); Check(schedule?.ThoiGianKetThuc.Date==date && schedule.ThoiGianKetThuc.TimeOfDay==TimeSpan.FromHours(14),"normal snapshot same day");
            var updatedRows=await Assign("[\"000001\"]",date,1,id:rows[0].Id,toanCa:true,maLoaiNghiPhep:"NP001");
            schedule=await data.GetScheduleAsync(rows[0].Id!.Value,date,uow);
            Check(updatedRows[0].Message=="" && schedule?.ToanCa==true && schedule.MaLoaiNghiPhep?.Trim()=="NP001","update persists full-day and leave type");
            Check((await Assign("[\"000001\"]",date,1))[0].Message=="Nhan vien da co lich trong ngay","duplicate rejected");
            Check((await Assign("[\"000003\"]",date,1))[0].Message=="Nhan vien khong con hoat dong","inactive employee rejected");
            Check((await Assign("[\"000002\"]",date,1,"STOP"))[0].Message=="Ca lam viec da ngung su dung","inactive shift rejected");
            await Exec("UPDATE #NhanVienCongViec SET MaBoPhan='02' WHERE MaNhanVien='000002';");
            Check((await Assign("[\"000002\"]",date,1))[0].Message=="Nhan vien khong thuoc bo phan","requested department is validated against employee assignment data");
            await Exec("UPDATE #NhanVienCongViec SET MaBoPhan='01' WHERE MaNhanVien='000002';");
            var night=await Assign("[\"000002\"]",date,1,"LT3"); schedule=await data.GetScheduleAsync(night[0].Id!.Value,date,uow);
            Check(schedule?.ThoiGianKetThuc.Date==date.AddDays(1) && schedule.ThoiGianKetThuc.TimeOfDay==TimeSpan.FromHours(6),"overnight snapshot next day");
            await Exec("UPDATE #CaLamViec SET GioKetThuc='08:00' WHERE MaCa='LT3'; UPDATE #PhanCongCa SET ThoiGianKetThuc=DATEADD(hour,8,CONVERT(datetime2,CONVERT(date,ThoiGianKetThuc))) WHERE MaNhanVien='000002';");
            Check((await Assign("[\"000002\"]",date.AddDays(1),1,"LT1"))[0].Message=="Ca lam viec trung thoi gian","cross-day overlap rejected");
            await Exec("UPDATE #CaLamViec SET GioKetThuc='06:00' WHERE MaCa='LT3'; UPDATE #PhanCongCa SET ThoiGianKetThuc=DATEADD(hour,6,CONVERT(datetime2,CONVERT(date,ThoiGianKetThuc))) WHERE MaNhanVien='000002';");
            await Exec("UPDATE #CaLamViec SET GioBatDau='23:00' WHERE MaCa='LT3';");
            schedule=await data.GetScheduleAsync(night[0].Id!.Value,date,uow);Check(schedule?.ThoiGianBatDau.TimeOfDay==TimeSpan.FromHours(22),"master edit preserves existing snapshot");
            await Exec("UPDATE #PhanCongCa SET TrangThai='4' WHERE MaNhanVien='000001';");
            Check((await Assign("[\"000001\"]",date,1,"LT3",id:rows[0].Id))[0].Message=="Lich lam viec da khoa","locked update rejected");
            Check(await Tx(()=>data.ChangeScheduleStatusAsync(rows[0].Id!.Value,date,"5","tester",uow))=="Lich lam viec da khoa","locked cancellation rejected");
            Check(await Tx(()=>data.ChangeScheduleStatusAsync(night[0].Id!.Value,date,"3","tester",uow))==null,"confirm assigned schedule");
            Check(await Tx(()=>data.LockSchedulesAsync(new() { TuNgay=date,DenNgay=date.AddDays(1) },"tester",uow))==1,"lock confirmed only");
            await Exec("DELETE #PhanCongCa; UPDATE #CaLamViec SET GioBatDau='22:00' WHERE MaCa='LT3';");
            var template=new LichLamViecMauInput { MaMau="WEEK",TenMau="Week",MaBoPhan="01",NgayTrongTuan=Enumerable.Range(2,7).Select(x=>new NgayLichLamViecMauInput { ThuTrongTuan=x,MaCa=x==8 ? "OFF":"LT1" }).ToList() };
            Check(await Tx(()=>data.SaveTemplateAsync(template,true,"tester",uow))==null,"template CRUD insert");
            var applied=await Assign("[\"000001\"]",new DateTime(2026,10,5),7,null,"WEEK");Check(applied.All(x=>x.Id.HasValue),"template week applied in one SQL call");
            var sunday=await data.GetScheduleAsync(applied.Single(x=>x.NgayLamViec.DayOfWeek==DayOfWeek.Sunday).Id!.Value,new(2026,10,11),uow);Check(sunday?.MaCa.Trim()=="OFF","Sunday resolves weekday 8 independently of DATEFIRST");
            Check((await Assign("[\"000001\"]",new DateTime(2026,10,11),1,"OFF"))[0].Message=="Nhan vien da co lich trong ngay","off-day duplicate rejected per row");
            await Exec("DELETE #PhanCongCa; UPDATE #CaLamViec SET GioKetThuc='08:00' WHERE MaCa='LT3'; UPDATE #LichLamViecMau SET MaCa='LT3' WHERE ThuTrongTuan=2;");
            var conflicting=await Assign("[\"000001\"]",new DateTime(2026,10,5),2,null,"WEEK");
            Check(conflicting.Count==2 && conflicting.All(x=>x.Message=="Ca lam viec trung thoi gian" && !x.Id.HasValue),"both intra-batch overlap candidates rejected");
            await Exec("UPDATE #CaLamViec SET GioKetThuc='06:00' WHERE MaCa='LT3'; UPDATE #LichLamViecMau SET MaCa='LT1' WHERE ThuTrongTuan=2;");
            Check(await Tx(()=>data.DeleteTemplateAsync("WEEK","tester",uow))==null,"template deletion works without department scope");
            await Exec("DELETE #PhanCongCa;");
            var custom=await Assign("[\"000001\"]",date,1,"LT1",startTime:new TimeSpan(8,30,0),endTime:new TimeSpan(17,15,0));
            var customSchedule=await data.GetScheduleAsync(custom[0].Id!.Value,date,uow);
            Check(custom[0].Message=="" && customSchedule?.MaCa.Trim()=="LT1" && customSchedule.ThoiGianBatDau.TimeOfDay==new TimeSpan(8,30,0) && customSchedule.ThoiGianKetThuc.TimeOfDay==new TimeSpan(17,15,0) && customSchedule.ThoiGianKetThuc.Date==date,"assignment snapshots frontend daytime times over master times");
            await Exec("DELETE #PhanCongCa;");
            var customNight=await Assign("[\"000001\"]",date,1,"LT1",startTime:new TimeSpan(22,0,0),endTime:new TimeSpan(7,0,0));
            customSchedule=await data.GetScheduleAsync(customNight[0].Id!.Value,date,uow);
            Check(customNight[0].Message=="" && customSchedule?.ThoiGianBatDau.TimeOfDay==new TimeSpan(22,0,0) && customSchedule?.ThoiGianKetThuc.TimeOfDay==new TimeSpan(7,0,0) && customSchedule?.ThoiGianKetThuc.Date==date.AddDays(1),"frontend overnight times snapshot next-day end");
            Check((await Assign("[\"000001\"]",date.AddDays(1),1,"LT1"))[0].Message=="Ca lam viec trung thoi gian","frontend overnight time participates in overlap validation");
            await Exec("DELETE #PhanCongCa;");
            var rotatingRows=System.Text.Json.JsonSerializer.Serialize(new[]
            {
                new PhanCongHangLoatRowInput { NgayLamViec=date,MaNhanVien="000001",MaCa="LT1",MaBoPhan="01",MaChucVu="CV01",ThoiGianBatDau=date.Add(new TimeSpan(6,0,0)),ThoiGianKetThuc=date.Add(new TimeSpan(14,0,0)),TrangThai="2",NguonPhanCong="1" },
                new PhanCongHangLoatRowInput { NgayLamViec=date,MaNhanVien="000002",MaCa="LT3",MaBoPhan="01",MaChucVu="CV01",ThoiGianBatDau=date.Add(new TimeSpan(22,0,0)),ThoiGianKetThuc=date.AddDays(1).Add(new TimeSpan(6,0,0)),TrangThai="2",NguonPhanCong="2" }
            });
            var rotatingAssignments=await Tx(()=>data.AssignRowsAsync(rotatingRows,"tester","1",uow));
            var dayShift=await data.GetScheduleAsync(rotatingAssignments.Single(x=>x.MaNhanVien=="000001").Id!.Value,date,uow);
            var nightShift=await data.GetScheduleAsync(rotatingAssignments.Single(x=>x.MaNhanVien=="000002").Id!.Value,date,uow);
            Check(rotatingAssignments.Count==2 && rotatingAssignments.All(x=>x.Message=="" && x.Id.HasValue) && dayShift?.MaCa.Trim()=="LT1" && nightShift?.MaCa.Trim()=="LT3" && nightShift.ThoiGianBatDau.TimeOfDay==new TimeSpan(22,0,0),"mixed rotating shifts inserted from individual rows in one set-based call");
            await Exec("DELETE #PhanCongCa;");
            for(int i=4;i<=10;i++) await Exec($"INSERT #NhanVien VALUES('{i:D6}','T','','Employee','1',NULL); INSERT #NhanVienCongViec(MaNhanVien,MaBoPhan,MaChucVu,IsActive) VALUES('{i:D6}','01','CV01',1);");
            await Exec("UPDATE #NhanVien SET TrangThaiNhanVien='1' WHERE MaNhanVien='000003';");
            var employees=System.Text.Json.JsonSerializer.Serialize(Enumerable.Range(1,10).Select(x=>x.ToString("D6")));
            var bulk=await Assign(employees,date,7);Check(bulk.Count==70 && bulk.All(x=>x.Id.HasValue),"10 x 7 bulk assignments");
            await Exec("DELETE #PhanCongCa;");
            var a=await Assign("[\"000001\"]",date,1);var b=await Assign("[\"000002\"]",date,1,"LT3");
            Check(await Tx(()=>data.CreateSwapAsync(new() { NgayLamViec=date,MaNhanVienDoi="000002",MaCaMoi="LT3" },"000001","tester","1",uow))==null,"create swap from JWT requester");
            var requests=await data.GetSwapRequestsAsync(date,date.AddDays(1),null);var request=requests.Single();
            await Exec("ALTER TABLE #YeuCauDoiCa ADD CONSTRAINT CK_XepCaTestApprover CHECK(NguoiDuyet IS NULL OR NguoiDuyet='000002');");
            var failed=false;
            try { await Tx(()=>data.ApproveSwapAsync(request.Id,date,"000001","tester","1",uow)); } catch(SqlException) { failed=true; }
            Check(failed && (await data.GetScheduleAsync(a[0].Id!.Value,date,uow))?.MaCa.Trim()=="LT1" && (await data.GetSwapAsync(request.Id,date,uow))?.TrangThai=="1","approval failure rolls back schedules and request");
            await Exec("ALTER TABLE #YeuCauDoiCa DROP CONSTRAINT CK_XepCaTestApprover;");
            Check(await Tx(()=>data.ApproveSwapAsync(request.Id,date,"000001","tester","1",uow))==null,"swap approval atomic update");
            var sa=await data.GetScheduleAsync(a[0].Id!.Value,date,uow);var sb=await data.GetScheduleAsync(b[0].Id!.Value,date,uow);
            Check(sa?.MaCa.Trim()=="LT3" && sb?.MaCa.Trim()=="LT1" && sa.NguonPhanCong=="4","both schedule snapshots swapped");
            Check(await Tx(()=>data.ApproveSwapAsync(request.Id,date,"000001","tester","1",uow))=="Yeu cau doi ca da duoc xu ly","processed request cannot approve twice");
            await Exec("DELETE #PhanCongCa; INSERT #NgayLe VALUES('2026-10-12','2026-10-13');");
            // Exercise this API against the migrated schema: the four legacy columns do not exist.
            async Task<int> AdministrativeCount(string condition)
            {
                await using var command=new SqlCommand("SELECT COUNT(*) FROM #PhanCongCa WHERE "+condition,conn);
                return (int)(await command.ExecuteScalarAsync())!;
            }
            var adminRows=await Tx(()=>data.AssignAdministrativeMonthAsync(10,2026,"tester","1",uow));
            Check(adminRows.Count==220 && adminRows.All(x=>x.Id.HasValue && x.Message.Length==0),"monthly administrative schedule creates 10 employees x 22 weekdays");
            Check(await AdministrativeCount("MaCa<>'01DAI' OR CONVERT(time,ThoiGianBatDau)<>'08:00' OR CONVERT(time,ThoiGianKetThuc)<>'17:00'")==0,
                "administrative inserts use D 08:00-17:00 despite competing 01:00-10:00 shift");
            Check(adminRows.All(x=>x.NgayLamViec.DayOfWeek is not DayOfWeek.Saturday and not DayOfWeek.Sunday),"administrative schedule excludes Saturday and Sunday");
            Check(await AdministrativeCount("MaNhanVien='000001' AND NgayLamViec='20261014' AND MaCa='01DAI' AND ToanCa=1 AND MaLoaiNghiPhep IS NULL AND ThoiGianBatDau='2026-10-14T08:00:00' AND ThoiGianKetThuc='2026-10-14T17:00:00'")==1,
                "department administrative shift stores full start and end timestamps");
            Check(await AdministrativeCount("MaNhanVien='000001' AND NgayLamViec='20261012' AND MaCa='01DAI' AND ToanCa=1 AND MaLoaiNghiPhep='PH000'")==1,
                "holiday range retains administrative leave flags");
            for (var dateFirst=1;dateFirst<=7;dateFirst++)
            {
                await Exec($"SET DATEFIRST {dateFirst}; DELETE #PhanCongCa;");
                var weekdayRows=await Tx(()=>data.AssignAdministrativeMonthAsync(10,2026,"tester","1",uow));
                Check(weekdayRows.Count==220 && weekdayRows.All(x=>x.Id.HasValue && x.Message.Length==0 && x.NgayLamViec.DayOfWeek is not DayOfWeek.Saturday and not DayOfWeek.Sunday),$"administrative weekdays are independent of DATEFIRST {dateFirst}");
                await using var weekendCheck=new SqlCommand("SELECT COUNT(*) FROM #PhanCongCa WHERE ((DATEDIFF(day, CONVERT(date, '19000101', 112), NgayLamViec) % 7 + 7) % 7) IN (5,6);",conn);
                Check((int)(await weekendCheck.ExecuteScalarAsync())! == 0,"no weekend schedules persisted");
                var duplicateAdmin=await Tx(()=>data.AssignAdministrativeMonthAsync(10,2026,"tester","1",uow));
                Check(duplicateAdmin.Count==220 && duplicateAdmin.All(x=>!x.Id.HasValue && x.Message=="Nhan vien da co lich trong ngay"),"existing monthly schedules are not overwritten");
            }
            await Exec("DELETE #PhanCongCa; DELETE #NhanVienNghiPhep;");
            await Exec("DELETE #PhanCongCa; UPDATE #CaLamViec SET GioBatDau='22:00',GioKetThuc='06:00',QuaNgay=1 WHERE MaCa='01DAI';");
            var overnightAdmin=await Tx(()=>data.AssignAdministrativeMonthAsync(10,2026,"tester","1",uow));
            Check(overnightAdmin.All(x=>x.Id.HasValue)
                && await AdministrativeCount("MaNhanVien='000001' AND NgayLamViec='20261001' AND ThoiGianBatDau='2026-10-01T22:00:00' AND ThoiGianKetThuc='2026-10-02T06:00:00'")==1,
                "administrative overnight shift stores the next day's end timestamp");
            await Exec("DELETE #PhanCongCa; UPDATE #CaLamViec SET GioBatDau='08:00',GioKetThuc='17:00',QuaNgay=0 WHERE MaCa='01DAI';");
            await Exec("INSERT #PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,ThoiGianBatDau,ThoiGianKetThuc,TrangThai) VALUES(-1,'20260930','000001','01DAI','2026-09-30T22:00:00','2026-10-01T09:00:00','2');");
            var overlappingAdmin=await Tx(()=>data.AssignAdministrativeMonthAsync(10,2026,"tester","1",uow));
            Check(overlappingAdmin.Single(x=>x.MaNhanVien=="000001" && x.NgayLamViec==new DateTime(2026,10,1)).Message=="Ca lam viec trung thoi gian",
                "administrative overlap compares timestamps across different work dates");
            await Exec("DELETE #PhanCongCa;");
            await Exec("DELETE #PhanCongCa; DELETE #NhanVienNghiPhep;");
            await LeaveSqlChecks.Run(data,conn,uow);
            await RotationSqlChecks.Run(data,conn,uow);
            await IndividualAssignmentSqlChecks.Run(data,conn,uow);
            await SwapSqlChecks.Run(data,conn,uow);
            await SwapConcurrencyChecks.Run(helper,conn,pcSequence,swapSequence);
            Console.WriteLine("ALL XEPCA SQL INTEGRATION CHECKS PASSED (temporary fixtures only)");
        }
        finally
        {
            await Exec($"EXEC tempdb.sys.sp_executesql N'DROP SEQUENCE IF EXISTS dbo.{pcSequence}'; EXEC tempdb.sys.sp_executesql N'DROP SEQUENCE IF EXISTS dbo.{swapSequence}';");
        }
    }
}
public sealed class TempUow(SqlConnection connection) : IUnitOfWorks
{
    public SqlConnection? Connection=>connection; public SqlTransaction? Transaction {get;private set;}
    public async Task BeginTransactionAsync()=>Transaction=(SqlTransaction)await connection.BeginTransactionAsync();
    public async Task CommitAsync(){await Transaction!.CommitAsync();await Transaction.DisposeAsync();Transaction=null;}
    public async Task RollbackAsync(){if(Transaction!=null){await Transaction.RollbackAsync();await Transaction.DisposeAsync();Transaction=null;}}
}
public sealed class TempDb(IDbHelper db,SqlConnection fixture,string pcSequence,string swapSequence,string fixturePrefix="#") : IDbHelper
{
    private string Rewrite(string sql)
    {
        sql=sql.Replace("dbo.XepCa_PhanCongCaSequence","tempdb.dbo."+pcSequence).Replace("dbo.XepCa_YeuCauDoiCaSequence","tempdb.dbo."+swapSequence);
        foreach(var table in new[] {"CaCoDinhNhanVien","NhuCauDinhBien","NhanVienNghiPhep","NhanVienCongViec","LichLamViecMau","YeuCauDoiCa","PhanCongCa","CaLamViec","NhanVien","BoPhan","ChucVu","NgayLe"}) sql=sql.Replace("dbo."+table,fixturePrefix+table);
        return sql;
    }
    public Task<SqlConnection> CreateConnectionAsync(CancellationToken cancellationToken=default)=>Task.FromResult(fixture);
    public Task<T> ExecuteReaderAsync<T>(string commandText,Func<System.Data.Common.DbDataReader,Task<T>> map,CommandType commandType=CommandType.Text,SqlParameter[]? parameters=null,SqlConnection? connection=null,SqlTransaction? transaction=null,CancellationToken cancellationToken=default)=>db.ExecuteReaderAsync(Rewrite(commandText),map,commandType,parameters,fixture,transaction,cancellationToken);
    public Task<List<T>> ExecuteQueryAsync<T>(string commandText,CommandType commandType=CommandType.Text,SqlParameter[]? parameters=null,SqlConnection? connection=null,SqlTransaction? transaction=null) where T:new()=>db.ExecuteQueryAsync<T>(Rewrite(commandText),commandType,parameters,fixture,transaction);
    public Task<T?> ExecuteSingleAsync<T>(string commandText,CommandType commandType=CommandType.Text,SqlParameter[]? parameters=null,SqlConnection? connection=null,SqlTransaction? transaction=null) where T:new()=>db.ExecuteSingleAsync<T>(Rewrite(commandText),commandType,parameters,fixture,transaction);
    public Task<int> ExecuteNonQueryAsync(string commandText,CommandType commandType=CommandType.Text,SqlParameter[]? parameters=null,SqlConnection? connection=null,SqlTransaction? transaction=null)=>db.ExecuteNonQueryAsync(Rewrite(commandText),commandType,parameters,fixture,transaction);
    public Task<T?> ExecuteScalarAsync<T>(string commandText,CommandType commandType=CommandType.Text,SqlParameter[]? parameters=null,SqlConnection? connection=null,SqlTransaction? transaction=null)=>db.ExecuteScalarAsync<T>(Rewrite(commandText),commandType,parameters,fixture,transaction);
}




