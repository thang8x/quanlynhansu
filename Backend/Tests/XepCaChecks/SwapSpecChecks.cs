using System.Reflection;
using System.Security.Claims;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class SwapSpecChecks
{
    public static void Check(bool value,string name)
    {
        if (!value) throw new Exception(name);
        Console.WriteLine("PASS SWAP " + name);
    }

    public sealed class Fixture
    {
        public FakeUow Uow=new();
        public XepCaServices Service;
        public List<SwapScheduleRow> Rows=new();
        public List<SwapLeaveRow> Leaves=new();
        public List<SwapDemandRow> Demands=new();
        public List<PhanCongCaDto> Writes=new();
        public bool FailInsert;
        public bool FailSecondUpdate;
        public YeuCauDoiCaDto? History;
        public SwapScheduleRow A;
        public SwapScheduleRow B;

        public Fixture(bool sameDay=false,bool sameShift=false,DateTime? dateA=null,DateTime? dateB=null)
        {
            var a=dateA ?? new DateTime(2026,10,6);
            var b=dateB ?? (sameDay ? a : new DateTime(2026,10,7));
            A=Row(101,"000001",a,"LT1");
            B=Row(202,"000002",b,sameShift ? "LT1" : "LT3");
            A.IsLocked=true; B.IsLocked=false;
            A.MaChucVu="CV01"; B.MaChucVu="CV02";
            B.ThoiGianBatDau=b.AddHours(16); B.ThoiGianKetThuc=b.AddHours(23);
            Rows.Add(A); Rows.Add(B);
            var starts=new HashSet<DateTime> { Week(a),Week(b) };
            var id=1000L;
            foreach (var start in starts)
            {
                foreach (var employee in new[] { "000001","000002" })
                {
                    for (var day=0;day<7;day++)
                    {
                        var date=start.AddDays(day);
                        if (date == a || date == b) continue;
                        Rows.Add(Row(id++,employee,date,"LT1"));
                    }
                }
            }
            for (var day=1;day<=7;day++)
            {
                Demands.Add(new() { MaPhongBan="01",MaCa="LT1",ThuTrongTuan=day,SoLuongToiThieu=0,SoLuongToiDa=10 });
                Demands.Add(new() { MaPhongBan="01",MaCa="LT3",ThuTrongTuan=day,SoLuongToiThieu=0,SoLuongToiDa=10 });
            }
            var repo=DispatchProxy.Create<IXepCaData,Stub>();
            ((Stub)(object)repo).Handler=(name,args)=>
            {
                Check(args.Contains(Uow),"shared transaction " + name);
                switch (name)
                {
                    case "GetSwapSchedulesAsync": return Task.FromResult(Rows.Where(r=>r.Id==101 || r.Id==202).ToList());
                    case "GetSwapEmployeeSchedulesAsync": return Task.FromResult(Rows);
                    case "GetSwapLeavesAsync": return Task.FromResult(Leaves);
                    case "GetSwapDemandsAsync": return Task.FromResult(Demands);
                    case "GetSwapStaffingSchedulesAsync": return Task.FromResult(Rows);
                    case "UpdateSwapScheduleAsync":
                        Writes.Add((PhanCongCaDto)args[0]!);
                        return Task.FromResult(FailSecondUpdate && Writes.Count==2 ? 0 : 1);
                    case "InsertCompletedSwapAsync":
                        if (FailInsert) throw new Exception("PRIVATE_INSERT_DETAILS");
                        History=(YeuCauDoiCaDto)args[0]!;
                        History.Id=999;
                        return Task.FromResult<YeuCauDoiCaDto?>(History);
                    default: throw new Exception(name);
                }
            };
            var principal=new ClaimsPrincipal(new ClaimsIdentity(new[] {
                new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim("MaNhanVien","000099"),new Claim(ClaimTypes.Role,"5") },"test"));
            var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=principal } };
            Service=new XepCaServices(repo,NullLogger<XepCaServices>.Instance,Uow,context,new ConfigurationBuilder().Build());
        }
    }

    public static DateTime Week(DateTime date)=>date.Date.AddDays(-((int)date.DayOfWeek+6)%7);
    public static SwapScheduleRow Row(long id,string employee,DateTime date,string shift)=>new()
    {
        Id=id,MaNhanVien=employee,NgayLamViec=date,MaCa=shift,MaBoPhan="01",MaChucVu="CV01",
        ThoiGianBatDau=date.AddHours(8),ThoiGianKetThuc=date.AddHours(16),GioCongChuan=8,
        HeSoCa=1,TrangThai="2",ToanCa=true,CaIsActive=true,LoaiCa=shift=="LT3" ? "N" : "M"
    };

    public static async Task Run()
    {
        async Task Reject(Fixture f,string code,string label)
        {
            var result=await f.Service.DoiCaAsync(101,202,"test");
            Check(!result.IsResults && result.Message==code,label + " got " + result.Message);
            Check(f.Uow.Commits==0 && f.Uow.Rollbacks==1 && f.History==null,label + " rolls back");
        }
        foreach (var settings in new[] { (Day:true,Shift:false),(Day:false,Shift:true),(Day:false,Shift:false) })
        {
            var f=new Fixture(settings.Day,settings.Shift);
            var result=await f.Service.DoiCaAsync(101,202,"test");
            Check(result.IsResults,"allowed date/shift matrix " + result.Message);
            Check(f.Uow.Commits==1 && f.Writes.Count==2,"atomic writes");
            Check(f.History?.NgayLamViecCu==f.A.NgayLamViec && f.History.NgayLamViec==f.B.NgayLamViec,"history dates");
            Check(f.History?.NguoiDuyet=="000099" && f.History.TruocDoi?.Count==2 && f.History.SauDoi?.Count==2,"audit actor and snapshots");
            Check(f.History!.SauDoi![0].IsLocked && !f.History.SauDoi[1].IsLocked,"lock metadata stays with employee");
            Check(f.History.SauDoi[0].MaChucVu=="CV01" && f.History.SauDoi[1].MaChucVu=="CV02","organization stays with employee");
        }
        await Reject(new Fixture(true,true),DoiCaConstants.SameDateSameShift,"same day and shift");
        var half=new Fixture(); half.A.ToanCa=false;
        await Reject(half,DoiCaConstants.HalfShift,"half shift");
        var unknown=new Fixture(); unknown.B.ToanCa=null;
        await Reject(unknown,DoiCaConstants.HalfShift,"unknown full shift flag");
        var cancelled=new Fixture(); cancelled.B.TrangThai="5";
        await Reject(cancelled,DoiCaConstants.CancelledShift,"cancelled");
        var sameEmployee=new Fixture(); sameEmployee.B.MaNhanVien=sameEmployee.A.MaNhanVien;
        await Reject(sameEmployee,DoiCaConstants.SameEmployee,"same employee");
        var leave=new Fixture(); leave.Leaves.Add(new() { MaNhanVien="000001",TuNgay=leave.B.NgayLamViec.AddHours(10),DenNgay=leave.B.NgayLamViec.AddHours(12) });
        await Reject(leave,DoiCaConstants.LeaveConflict,"registered leave on received date");
        var off=new Fixture(); off.B.LoaiCa="O";
        await Reject(off,DoiCaConstants.LeaveConflict,"off shift");
        var overlap=new Fixture(); overlap.Rows.Add(Row(300,"000001",overlap.B.NgayLamViec,"LT1"));
        await Reject(overlap,DoiCaConstants.ShiftOverlap,"overlap with another assignment");
        var few=new Fixture(); few.Rows.RemoveAt(2);
        await Reject(few,DoiCaConstants.MinWorkDays,"five workdays");
        var cross=new Fixture(dateA:new(2026,10,6),dateB:new(2026,10,13));
        cross.Rows.RemoveAll(r=>r.Id!=101 && r.MaNhanVien=="000001" && r.NgayLamViec==new DateTime(2026,10,5));
        await Reject(cross,DoiCaConstants.MinWorkDays,"cross-week source loses sixth day");
        var missing=new Fixture(); missing.Demands.Clear();
        await Reject(missing,DoiCaConstants.ConfigurationRequired,"missing staffing config");
        var max=new Fixture(); foreach(var d in max.Demands) d.SoLuongToiDa=0;
        await Reject(max,DoiCaConstants.StaffingViolation,"staffing maximum");
        var min=new Fixture(); foreach(var d in min.Demands) { d.SoLuongToiThieu=5; d.SoLuongToiDa=10; }
        await Reject(min,DoiCaConstants.StaffingViolation,"staffing minimum");
        var replacement=new Fixture(); replacement.A.MaNhanVienThaThe="000003";
        await Reject(replacement,DoiCaConstants.ReplacementUnsupported,"replacement metadata");
        var noRow=new Fixture(); noRow.Rows.Remove(noRow.A);
        await Reject(noRow,DoiCaConstants.NotFound,"missing assignment");
        var month=new Fixture(dateA:new(2026,10,31),dateB:new(2026,11,1));
        var monthResult=await month.Service.DoiCaAsync(101,202,"month boundary");
        Check(monthResult.IsResults && monthResult.Data?.NgayLamViec.Month==11,"month boundary swap");
        var overnight=new Fixture(); overnight.B.ThoiGianBatDau=overnight.B.NgayLamViec.AddHours(22);
        overnight.B.ThoiGianKetThuc=overnight.B.NgayLamViec.AddDays(1).AddHours(9);
        await Reject(overnight,DoiCaConstants.ShiftOverlap,"overnight overlaps next morning");
        var duplicateDemand=new Fixture(); duplicateDemand.Demands.Add(duplicateDemand.Demands[4]);
        await Reject(duplicateDemand,DoiCaConstants.ConfigurationRequired,"duplicate applicable staffing");
        var insertFailure=new Fixture { FailInsert=true };
        await Reject(insertFailure,ErrorMessagesCode.XepCa.InternalError,"insert failure");
        var updateFailure=new Fixture { FailSecondUpdate=true };
        await Reject(updateFailure,DoiCaConstants.UpdateFailed,"second update failure");
        var concurrent=new Fixture(); concurrent.A.UpdatedAt=new(2026,10,1);
        var stale=await concurrent.Service.DoiCaAsync(101,202,"test",new DateTime(2026,10,2));
        Check(stale.Message==DoiCaConstants.ConcurrentModification && concurrent.Writes.Count==0,"stale version rejected");
        Console.WriteLine("ALL SWAP SPEC CHECKS PASSED");
    }
}



