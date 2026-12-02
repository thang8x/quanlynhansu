using System.Reflection;
using System.Security.Claims;
using System.Text.Json;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.XepCa;
using Microsoft.Extensions.DependencyInjection;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class RotationChecks
{
    public static async Task Run()
    {
        int passed = 0;
        void Check(bool value, string label)
        {
            if (!value) throw new Exception(label);
            passed++;
            Console.WriteLine("PASS " + label);
        }
        var input = new LichXoayCaInput { MaBoPhan="01",TuNgay=new(2026,10,12),DenNgay=new(2026,10,18) };
        List<RotationEmployee> Employees(int count)
        {
            var result = new List<RotationEmployee>();
            for(int index=1;index<=count;index++) result.Add(new() { MaNhanVien=index.ToString("D6"),MaChucVu="CV01" });
            return result;
        }
        var shifts = new List<CaLamViecDto>
        {
            new() { MaCa="DAY",LoaiHinhLamViec="C",GioBatDau=TimeSpan.FromHours(8),GioKetThuc=TimeSpan.FromHours(16),IsActive=true },
            new() { MaCa="NIGHT",LoaiHinhLamViec="C",GioBatDau=TimeSpan.FromHours(22),GioKetThuc=TimeSpan.FromHours(6),QuaNgay=true,IsActive=true },
            new() { MaCa="OFF",LoaiHinhLamViec="C",GioBatDau=TimeSpan.Zero,GioKetThuc=TimeSpan.Zero,IsActive=true }
        };
        List<RotationDemand> Demand(int dayMinimum,int dayMaximum,int nightMinimum=0,int nightMaximum=0)
        {
            var result = new List<RotationDemand>();
            for(int weekday=0;weekday<7;weekday++)
            {
                result.Add(new() { MaCa="DAY",ThuTrongTuan=weekday,SoLuongToiThieu=dayMinimum,SoLuongToiDa=dayMaximum });
                if(nightMaximum>0) result.Add(new() { MaCa="NIGHT",ThuTrongTuan=weekday,SoLuongToiThieu=nightMinimum,SoLuongToiDa=nightMaximum });
            }
            return result;
        }
        var basic = WeeklyRotationPlanner.Create(input,Employees(7),shifts,Demand(6,6),[],[]);
        Check(basic.SoCaLamViec==42 && basic.SoNgayDO000==7 && basic.PhanCong.Count==49 && basic.DuDinhBien && basic.TatCaNhanVienDuSauNgay,"7 employees cover six workers daily and each works six days");
        foreach(var employee in basic.NhanVien) Check(employee.SoNgayDaXep==6 && employee.NgayNghi.Count==1,"one weekly rest day for "+employee.MaNhanVien);
        var rule = new RotationFixedShift { Id=1,MaNhanVien="000001",MaCa="NIGHT",NgayBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue),NhanVienThayTheUuTienId="000002" };
        var fixedNight = WeeklyRotationPlanner.Create(input,Employees(7),shifts,Demand(5,5,1,1),[rule],[]);
        int ownNight=0, replacementNight=0;
        foreach(var row in fixedNight.PhanCong)
        {
            if(row.MaNhanVien!="000001" && row.MaNhanVienThaThe!="000001") continue;
            if(row.MaCa=="DO000") continue;
            Check(row.MaCa=="NIGHT" && row.ThoiGianKetThuc.Date==row.NgayLamViec.AddDays(1),"fixed owner keeps the overnight shift");
            if(row.MaNhanVienThaThe==null) ownNight++;
            else { replacementNight++;Check(row.MaNhanVien=="000002" && row.MaNhanVienThaThe=="000001","preferred substitute covers fixed owner's weekly rest"); }
        }
        Check(ownNight==6 && replacementNight==1 && fixedNight.TatCaNhanVienDuSauNgay,"fixed owner works six days; substitute receives actual work credit");
        bool noOverlap=true;
        foreach(var row in fixedNight.PhanCong)
            foreach(var other in fixedNight.PhanCong)
                if(!ReferenceEquals(row,other) && row.MaCa!="DO000" && other.MaCa!="DO000" && row.MaNhanVienLamViec==other.MaNhanVienLamViec
                    && (row.NgayLamViec==other.NgayLamViec || (row.ThoiGianBatDau<other.ThoiGianKetThuc && row.ThoiGianKetThuc>other.ThoiGianBatDau))) noOverlap=false;
        Check(noOverlap,"actual employee has no duplicate or overlapping work");
        rule.NhanVienThayTheUuTienId="999999";
        var fallback=WeeklyRotationPlanner.Create(input,Employees(7),shifts,Demand(5,5,1,1),[rule],[]);
        Check(fallback.DuDinhBien && fallback.TatCaNhanVienDuSauNgay,"unavailable preferred worker falls back to an eligible colleague");
        var doubleFixed=new List<RotationFixedShift>
        {
            new() { Id=1,MaNhanVien="000001",MaCa="NIGHT",NgayBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue),NhanVienThayTheUuTienId="000003" },
            new() { Id=2,MaNhanVien="000002",MaCa="NIGHT",NgayBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue),NhanVienThayTheUuTienId="000003" }
        };
        var multiple=WeeklyRotationPlanner.Create(input,Employees(14),shifts,Demand(10,10,2,2),doubleFixed,[]);
        Check(multiple.DuDinhBien && multiple.TatCaNhanVienDuSauNgay,"multiple fixed night owners and shared substitute preserve weekly coverage");
        bool uniqueWorkers=true;
        foreach(var row in multiple.PhanCong)
            foreach(var other in multiple.PhanCong)
                if(!ReferenceEquals(row,other) && row.NgayLamViec==other.NgayLamViec
                    && (row.MaNhanVien==other.MaNhanVien || row.MaNhanVienLamViec==other.MaNhanVienLamViec)) uniqueWorkers=false;
        Check(uniqueWorkers,"multiple owners cannot reserve the same substitute on one day");
        var flexible=WeeklyRotationPlanner.Create(input,Employees(12),shifts,Demand(5,6,5,6),[],[]);
        bool rotates=true;
        foreach(var employee in flexible.NhanVien)
        {
            var used=new HashSet<string>();
            foreach(var row in flexible.PhanCong) if(row.MaCa!="DO000" && row.MaNhanVienLamViec==employee.MaNhanVien) used.Add(row.MaCa);
            if(used.Count<2) rotates=false;
        }
        Check(flexible.DuDinhBien && flexible.TatCaNhanVienDuSauNgay && rotates,
            "flexible employees rotate between shifts while satisfying six-day and staffing requirements");
        var shortStaff=WeeklyRotationPlanner.Create(input,Employees(3),shifts,Demand(3,3),[],[]);
        Check(shortStaff.SoCaLamViec==18 && shortStaff.SoPhanCong==21 && !shortStaff.DuDinhBien && shortStaff.TatCaNhanVienDuSauNgay,"staff shortage returns valid partial assignments and demand deficits");
        var capped=WeeklyRotationPlanner.Create(input,Employees(7),shifts,Demand(1,1),[],[]);
        Check(capped.SoCaLamViec==7 && capped.SoPhanCong==49 && capped.DuDinhBien && !capped.TatCaNhanVienDuSauNgay,"maximum headcount remains a hard cap and unused work days are reported");
        var overrides=Demand(7,7);
        overrides.Add(new() { MaCa="DAY",NgayApDung=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(1),SoLuongToiThieu=0,SoLuongToiDa=0 });
        var closedTuesday=WeeklyRotationPlanner.Create(input,Employees(7),shifts,overrides,[],[]);
        Check(closedTuesday.SoCaLamViec==42 && closedTuesday.SoPhanCong==49 && closedTuesday.DuDinhBien && closedTuesday.TatCaNhanVienDuSauNgay,"dated override closes Tuesday; everyone rests that day");
        var duplicates=Demand(1,1);duplicates.Add(new() { MaCa="DAY",ThuTrongTuan=1,SoLuongToiThieu=1,SoLuongToiDa=1 });
        try { WeeklyRotationPlanner.Create(input,Employees(7),shifts,duplicates,[],[]);throw new Exception("duplicate demand accepted"); }
        catch(BusinessException ex) { Check(ex.Message=="XEPCA_ROTATION_DUPLICATE_DEMAND","duplicate templates rejected instead of silently summing"); }
        var external=new List<RotationExistingSchedule> { new() { MaNhanVien="000001",MaNhanVienThaThe="999999",MaBoPhan="02",NgayLamViec=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(-1),ThoiGianBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddHours(-2),ThoiGianKetThuc=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddHours(10) } };
        var boundary=WeeklyRotationPlanner.Create(input,Employees(7),shifts,Demand(6,6),[],external);
        foreach(var row in boundary.PhanCong)
            Check(row.MaCa=="DO000" || row.MaNhanVienLamViec!="000001" || row.ThoiGianBatDau>=external[0].ThoiGianKetThuc.AddMinutes(60),"previous-week substitution cannot overlap new assignments");

        var offRows=basic.PhanCong.Where(r=>r.MaCa=="DO000").ToList();
        Check(offRows.Count==7 && offRows.All(r=>r.GioCongChuan==0 && r.ThoiGianBatDau==r.NgayLamViec && r.ThoiGianKetThuc==r.NgayLamViec),
            "each unassigned day gets a zero-hour DO000 row");
        Check(basic.PhanCong.GroupBy(r=>(r.MaNhanVien,r.NgayLamViec)).All(g=>g.Count()==1),
            "one calendar row per actual employee and date including DO000");
        var beforeWeek=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(-1);
        foreach(var gap in new[] {59,60})
        {
            var prior=new List<RotationExistingSchedule> { new() { MaNhanVien="000001",MaCa="NIGHT",MaBoPhan="02",
                NgayLamViec=beforeWeek,ThoiGianBatDau=beforeWeek.AddHours(22),
                ThoiGianKetThuc=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddHours(8).AddMinutes(-gap) } };
            var restDemand=Demand(1,1);
            restDemand.Add(new() { MaCa="DAY",NgayApDung=input.DenNgay.ToDateTime(TimeOnly.MinValue),SoLuongToiThieu=0,SoLuongToiDa=0 });
            var withRest=WeeklyRotationPlanner.Create(input,Employees(1),shifts,restDemand,[],prior);
            var monday=withRest.PhanCong.Single(r=>r.NgayLamViec==input.TuNgay.ToDateTime(TimeOnly.MinValue));
            Check(gap==59 ? monday.MaCa=="DO000" : monday.MaCa=="DAY",
                "previous-week gap of "+gap+" minutes is evaluated exactly");
        }
        var adjacentShifts=new List<CaLamViecDto>
        {
            new() { MaCa="M6",LoaiHinhLamViec="C",GioBatDau=TimeSpan.FromHours(6),GioKetThuc=TimeSpan.FromHours(14),IsActive=true },
            new() { MaCa="A2",LoaiHinhLamViec="C",GioBatDau=TimeSpan.FromHours(14),GioKetThuc=TimeSpan.FromHours(22),IsActive=true }
        };
        var adjacentDemand=new List<RotationDemand>();
        for(int weekday=0;weekday<7;weekday++)
        {
            adjacentDemand.Add(new() { MaCa="M6",ThuTrongTuan=weekday,SoLuongToiThieu=1,SoLuongToiDa=2 });
            adjacentDemand.Add(new() { MaCa="A2",ThuTrongTuan=weekday,SoLuongToiThieu=1,SoLuongToiDa=2 });
        }
        var adjacent=WeeklyRotationPlanner.Create(input,Employees(3),adjacentShifts,adjacentDemand,[],[]);
        Check(adjacent.TatCaNhanVienDuSauNgay && adjacent.PhanCong.GroupBy(r=>(r.MaNhanVien,r.NgayLamViec)).All(g=>g.Count()==1),
            "M6 cannot be followed by A2 on the same working date");
        var repairDemand=Demand(1,1,1,1);
        repairDemand.RemoveAll(d=>d.ThuTrongTuan==6 || d.ThuTrongTuan==0);
        repairDemand.Add(new() { MaCa="DAY",ThuTrongTuan=6,SoLuongToiThieu=0,SoLuongToiDa=0 });
        repairDemand.Add(new() { MaCa="NIGHT",ThuTrongTuan=6,SoLuongToiThieu=2,SoLuongToiDa=2 });
        repairDemand.Add(new() { MaCa="DAY",ThuTrongTuan=0,SoLuongToiThieu=0,SoLuongToiDa=1 });
        repairDemand.Add(new() { MaCa="NIGHT",ThuTrongTuan=0,SoLuongToiThieu=0,SoLuongToiDa=0 });
        var repaired=WeeklyRotationPlanner.Create(input,Employees(2),shifts,repairDemand,
            [new() { Id=1,MaNhanVien="000001",MaCa="DAY",NgayBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue) }],[]);
        Check(repaired.TatCaNhanVienDuSauNgay && repaired.SoCaLamViec==12 && repaired.SoNgayDO000==2,
            "augmenting donor swaps repair a fixed employee's missing sixth day");

        var unconfigured=WeeklyRotationPlanner.Create(input,Employees(3),shifts,[],[],[]);
        Check(unconfigured.SoCaLamViec==0 && unconfigured.SoNgayDO000==21 && unconfigured.SoPhanCong==21
            && !unconfigured.DuDinhBien && !unconfigured.TatCaNhanVienDuSauNgay,
            "unconfigured week produces DO000 rows and explicit staffing warnings");
        foreach(var year in new[] {2016,2026})
        {
            var weekStart=year==2016 ? new DateTime(2016,10,17,9,45,0,DateTimeKind.Utc)
                : new DateTime(2026,10,19,9,45,0,DateTimeKind.Utc);
            var clockInput=new LichXoayCaInput { MaBoPhan="01",TuNgay=DateOnly.FromDateTime(weekStart),DenNgay=DateOnly.FromDateTime(weekStart.AddDays(6)) };
            var clockShift=new List<CaLamViecDto> { new() { MaCa="A2",LoaiHinhLamViec="C",IsActive=true,
                GioBatDau=TimeSpan.FromHours(14),GioKetThuc=TimeSpan.FromHours(22),QuaNgay=true } };
            var clockDemand=new List<RotationDemand>();
            for(int weekday=0;weekday<7;weekday++)
                clockDemand.Add(new() { MaCa="A2",ThuTrongTuan=weekday,SoLuongToiThieu=1,SoLuongToiDa=1 });
            clockDemand.Add(new() { MaCa="A2",NgayApDung=weekStart.Date.AddDays(6),SoLuongToiThieu=0,SoLuongToiDa=0 });
            var clockPlan=WeeklyRotationPlanner.Create(clockInput,Employees(1),clockShift,clockDemand,[],[]);
            var expectedDate=new DateTime(year,10,19);
            var afternoon=clockPlan.PhanCong.Single(r=>r.NgayLamViec==expectedDate);
            Check(afternoon.MaCa=="A2" && afternoon.ThoiGianBatDau==expectedDate.AddHours(14)
                && afternoon.ThoiGianKetThuc==expectedDate.AddHours(22)
                && afternoon.ThoiGianBatDau.Kind==DateTimeKind.Unspecified,
                "A2 uses the work date's year and 14:00-22:00 clocks without input time or timezone drift: "+year);
        }
        var inferredNightShift=new List<CaLamViecDto> { new() { MaCa="NIGHT",LoaiHinhLamViec="C",IsActive=true,
            GioBatDau=TimeSpan.FromHours(22),GioKetThuc=TimeSpan.FromHours(6),QuaNgay=false } };
        var inferredNightDemand=new List<RotationDemand>();
        for(int weekday=0;weekday<7;weekday++) inferredNightDemand.Add(new() { MaCa="NIGHT",ThuTrongTuan=weekday,SoLuongToiThieu=1,SoLuongToiDa=1 });
        var inferredNight=WeeklyRotationPlanner.Create(input,Employees(1),inferredNightShift,inferredNightDemand,[],[]);
        Check(inferredNight.PhanCong.Where(r=>r.MaCa=="NIGHT").All(r=>r.ThoiGianBatDau==r.NgayLamViec.AddHours(22)
            && r.ThoiGianKetThuc==r.NgayLamViec.AddDays(1).AddHours(6)),
            "overnight end date follows the clock wrap even if QuaNgay is stale");

        var manualRows = new List<RotationExistingSchedule>();
        foreach (var employee in Employees(3))
            for (int day=0; day<7; day++)
                manualRows.Add(new() { MaNhanVien=employee.MaNhanVien, MaBoPhan="01", MaCa=shifts[0].MaCa,
                    NgayLamViec=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day), ThoiGianBatDau=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day).AddHours(8),
                    ThoiGianKetThuc=input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day).AddHours(16) });
        var fullyManual=WeeklyRotationPlanner.Create(input,Employees(3),shifts,Demand(3,3),[],manualRows);
        Check(fullyManual.SoPhanCong==0 && fullyManual.DuDinhBien,
            "fully assigned week creates no rows and existing staffing satisfies demand");
        var reservedOff=WeeklyRotationPlanner.Create(input,Employees(3),shifts,Demand(3,3),[],
            [new() { MaNhanVien="000001",MaBoPhan="02",MaCa="DO000",NgayLamViec=input.TuNgay.ToDateTime(TimeOnly.MinValue) }]);
        Check(reservedOff.SoPhanCong==14 && reservedOff.PhanCong.All(r=>r.MaNhanVien!="000001"),
            "day off in another department reserves employee for the entire week");

        var uow=new LeaveFakeUow();
        var repository=DispatchProxy.Create<IXepCaData,LeaveStub>();
        var principal=new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier,"hod-tester")],"test"));
        var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext { User=principal } };
        var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> { ["XepCa:ActiveEmployeeStatus"]="1" }).Build();
        var clock=new RotationTestClock { UtcNow=new DateTimeOffset(2026,10,5,0,0,0,TimeSpan.Zero) };
        var service=new XepCaServices(repository,NullLogger<XepCaServices>.Instance,uow,context,config,clock);
        int reads=0,saves=0;bool fail=false;bool existingWeek=false;
        ((LeaveStub)(object)repository).Handler=(name,args)=>
        {
            Check(args.Contains(uow),"rotation read/write shares transaction: "+name);
            if(name=="SaveRotationAsync")
            {
                saves++;
                if(fail)throw new InvalidOperationException("PRIVATE_SQL_DETAILS");
                var rows=JsonSerializer.Deserialize<List<LichXoayCaRowDto>>((string)args[0]!)!;
                Check((string)args[2]! == "hod-tester" && rows.All(r=>r.TrangThai=="A" && r.NguonPhanCong=="A" && r.IsLocked && r.GioCongChuan==(r.MaCa=="DO000"?0:8) && r.HeSoCa==1),"new schema values and audit identity passed to save");
                return Task.FromResult(rows);
            }
            reads++;
            return name switch
            {
                "GetRotationEmployeesAsync"=>Task.FromResult(Employees(3)),
                "GetRotationShiftsAsync"=>Task.FromResult(shifts),
                "GetRotationDemandAsync"=>Task.FromResult(Demand(3,3)),
                "GetRotationFixedShiftsAsync"=>Task.FromResult(new List<RotationFixedShift>()),
                "GetRotationExistingAsync"=>Task.FromResult(existingWeek ? new List<RotationExistingSchedule> { new() { MaNhanVien="000001",MaBoPhan="01",NgayLamViec=input.TuNgay.ToDateTime(TimeOnly.MinValue) } } : new List<RotationExistingSchedule>()),
                _=>throw new Exception(name)
            };
        };
        foreach(var localDate in new[] { input.TuNgay.ToDateTime(TimeOnly.MinValue), input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(3), input.DenNgay.ToDateTime(TimeOnly.MinValue) })
        {
            clock.UtcNow=new DateTimeOffset(localDate,TimeSpan.FromHours(7)).ToUniversalTime();
            var blocked=await service.CreateLichXoayCaAsync(input);
            Check(!blocked.IsResults && blocked.Message==ErrorMessagesCode.XepCa.RotationCurrentWeek
                && reads==0 && saves==0, "current week blocked before database access including Monday/Sunday: "+localDate);
        }
        clock.UtcNow=new DateTimeOffset(input.DenNgay.ToDateTime(TimeOnly.MinValue).AddDays(1),TimeSpan.FromHours(7)).ToUniversalTime();
        Check((await service.CreateLichXoayCaAsync(input)).Message==ErrorMessagesCode.XepCa.RotationPastWeek
            && reads==0, "past week blocked at Monday midnight UTC+7");
        clock.UtcNow=new DateTimeOffset(input.TuNgay.ToDateTime(TimeOnly.MinValue),TimeSpan.FromHours(7)).ToUniversalTime().AddTicks(-1);
        var partial=await service.CreateLichXoayCaAsync(input);
        Check(partial.IsResults && partial.Data?.SoCaLamViec==18 && partial.Data.SoPhanCong==21 && !partial.Data.DuDinhBien && saves==1 && uow.Commits==1,"partial schedule is saved and committed with staffing warnings");
        int before=reads;
        Check(!(await service.CreateLichXoayCaAsync(new() { MaBoPhan="01",TuNgay=input.TuNgay.AddDays(1),DenNgay=input.DenNgay })).IsResults && reads==before,"non-Monday-to-Sunday input rejected before database access");
        existingWeek=true;
        var withManual = await service.CreateLichXoayCaAsync(input);
        Check(withManual.IsResults && withManual.Data?.SoPhanCong==14
            && withManual.Data.PhanCong.All(r=>r.MaNhanVien!="000001") && saves==2 && uow.Rollbacks==0,
            "manual assignment reserves whole employee week while other employees are scheduled");
        existingWeek=false;fail=true;
        Check((await service.CreateLichXoayCaAsync(input)).Message==ErrorMessagesCode.XepCa.InternalError && uow.Rollbacks==1,"failed save rolls back and hides database details");
        fail=false;
        var services=new ServiceCollection();services.AddLogging();services.AddAuthorization();
        services.AddSingleton<IXepCaServices>(service);
        services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
            .AddTypeExtension<XepCaQueries>().AddTypeExtension<XepCaMutations>().AddAuthorization();
        await using var provider=services.BuildServiceProvider();
        var executor=await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
        var request=OperationRequestBuilder.New().SetDocument("""
            mutation { createLichXoayCa(input:{maBoPhan:"01",tuNgay:"2026-10-12",denNgay:"2026-10-18"}) {
              isResults message data { tuNgay denNgay soPhanCong duDinhBien tatCaNhanVienDuSauNgay
                thieuDinhBien { maCa soLuongThieu } nhanVien { maNhanVien soNgayDaXep }
                phanCong { maNhanVien maNhanVienThaThe maNhanVienLamViec nguonPhanCong isLocked } }
            } }
            """).SetUser(principal).Build();
        var response=(await executor.ExecuteAsync(request)).ExpectOperationResult();
        Check(response.Errors is null or {Count:0},"authenticated GraphQL rotation mutation executes with shortage and substitution fields");
        Check(executor.Schema.ToString().Contains("tuNgay: LocalDate!")
            && executor.Schema.ToString().Contains("denNgay: LocalDate!"), "GraphQL rotation week boundaries use LocalDate");
        var anonymous=OperationRequestBuilder.New().SetDocument("""
            mutation { createLichXoayCa(input:{maBoPhan:"01",tuNgay:"2026-10-12",denNgay:"2026-10-18"}) { isResults } }
            """).SetUser(new ClaimsPrincipal()).Build();
        Check((await executor.ExecuteAsync(anonymous)).ExpectOperationResult().Errors is {Count:>0},"anonymous rotation mutation is denied");
        Console.WriteLine($"ALL {passed} ROTATION CHECKS PASSED");
    }
}

