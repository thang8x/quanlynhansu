using System.Security.Claims;
using System.Text.RegularExpressions;
using HrmsApi.Dto.Notifications;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Notifications;
using HrmsApi.Services.Notifications;
using HrmsApi.Workers;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class NotificationSqlChecks
{
    public static async Task Run()
    {
        var cs=Environment.GetEnvironmentVariable("HRMS_NOTIFICATION_SQL_TEST_CONNECTION")??throw new Exception("Use isolated Notification SQL script.");
        var builder=new SqlConnectionStringBuilder(cs);
        if(!builder.DataSource.StartsWith(@"(localdb)\CodexHrmsNotify_",StringComparison.OrdinalIgnoreCase)||builder.InitialCatalog!="tempdb")throw new Exception("Private notification LocalDB required.");
        var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?>{["ConnectionStrings:DefaultConnection"]=cs,["ConnectionStrings:AzureConnection"]=cs}).Build();
        var db=new DbHelper(config);var repo=new NotificationRepository(db,config);
        await using var connection=await db.CreateConnectionAsync();
        async Task Execute(string sql){await using var cmd=new SqlCommand(sql,connection){CommandTimeout=120};await cmd.ExecuteNonQueryAsync();}
        async Task<int> Count(string sql){await using var cmd=new SqlCommand(sql,connection);return Convert.ToInt32(await cmd.ExecuteScalarAsync());}
        async Task Script(string path,bool batches)
        {
            var sql=await File.ReadAllTextAsync(path);sql=Regex.Replace(sql,@"^\s*USE\s+\[HRMS\];\s*$","",RegexOptions.Multiline|RegexOptions.IgnoreCase);
            if(!batches){await Execute(sql);return;}
            foreach(var batch in Regex.Split(sql,@"^\s*GO\s*$",RegexOptions.Multiline|RegexOptions.IgnoreCase))if(!string.IsNullOrWhiteSpace(batch))await Execute(batch);
        }
        int passed=0;void Check(bool value,string label){if(!value)throw new Exception(label);passed++;Console.WriteLine("PASS SQL "+label);}
        async Task Reject(Func<Task> action,string label)
        {try{await action();throw new Exception("Expected SQL conflict: "+label);}catch(SqlException ex)when(ex.Number is >=51001 and <=51099){Check(true,label);}}
        if(await Count("SELECT COUNT(*) FROM sys.tables WHERE name IN('ThongBaoOutbox','NhanVien','PhanCongCa');")!=0)throw new Exception("Fixture collision.");
        await Script("Docs/Notifications/Reference/Schema.sql",true);
        await Script("Docs/Notifications/Reference/Procedures.sql",true);
        await Script("Sql/Notifications/Migrations/001_NotificationRuntime.sql",false);
        await Script("Sql/Notifications/Migrations/003_OptionalQueueIndexes.sql",false);
        Check(await Count("SELECT COUNT(*) FROM sys.indexes WHERE name IN('IX_ThongBaoOutbox_EmailPending','IX_ThongBaoOutbox_EmailLease');")==2,"optional email queue/lease indexes deploy");
        Check(await repo.ReadyAsync(default),"runtime migration ready gate");
        var channelInput=new ThongBaoCauHinhInput{MaKenh="ZALO",Provider="ZALO_API",TenHienThi="Zalo",SecretReference="SecretStore:Zalo",BatchSize=20,MaxRetry=3,DelayBetweenMessagesMs=0};
        var channelConfig=await repo.CreateChannelConfigAsync(channelInput,"tester",default);
        Check(channelConfig.Id>0&&channelConfig.MaKenh=="ZALO"&&channelConfig.SecretReference=="SecretStore:Zalo"&&channelConfig.RowVersion.Length==8,
            "channel config create returns schema and rowversion");
        Check((await repo.ChannelConfigAsync(channelConfig.Id,default))?.MaKenh=="ZALO"&&(await repo.ChannelConfigsAsync("ZALO",default)).Count==1,
            "channel config get and filtered list");
        var updatedChannel=await repo.UpdateChannelConfigAsync(channelConfig.Id,new(){MaKenh="ZALO",Provider="ZALO_API",TenHienThi="Zalo updated",
            SecretReference="SecretStore:Zalo2",BatchSize=25,MaxRetry=4,DelayBetweenMessagesMs=0,ExpectedRowVersion=channelConfig.RowVersion},"tester",default);
        Check(updatedChannel.TenHienThi=="Zalo updated"&&updatedChannel.RowVersion.Length==8&&updatedChannel.UpdatedAt.HasValue,
            "channel config update advances rowversion");
        await Reject(()=>repo.UpdateChannelConfigAsync(channelConfig.Id,new(){MaKenh="ZALO",Provider="ZALO_API",BatchSize=20,MaxRetry=3,
            DelayBetweenMessagesMs=0,ExpectedRowVersion=channelConfig.RowVersion},"tester",default),"channel config stale rowversion rejected");
        await repo.DeleteChannelConfigAsync(channelConfig.Id,"tester",default);
        Check(await repo.ChannelConfigAsync(channelConfig.Id,default) is null&&await Count("SELECT COUNT(*) FROM dbo.ThongBaoQuanTriAudit WHERE Operation LIKE 'CONFIG_%';")==3,
            "channel config delete is audited");
        var cfg=await repo.SaveConfigAsync(new(){SenderEmail="sender@example.invalid",IsEnabled=true,DelayBetweenMessagesMs=0,BatchSize=1},"tester",default);
        Check(cfg.SmtpHost=="smtp.gmail.com"&&cfg.UseStartTls&&cfg.SmtpPort==587&&cfg.SecretReference=="Notification__Email__AppPassword","safe Gmail config persisted by secret reference only");
        await Reject(()=>repo.SaveConfigAsync(new(){SenderEmail="sender@example.invalid",IsEnabled=true},"tester",default),"config optimistic concurrency rejects absent token on update");
        var tpl=await repo.SaveTemplateAsync(new(){MaMau="SCHEDULE",TenMau="Lịch",TieuDe="Lịch {{PhienBan}}",NoiDung="<p>{{HoTenNhanVien}}</p><a href=\"{{DuongDanLichCong}}\">Lịch</a>"},"tester",default);
        var tpl2=await repo.UpdateTemplateAsync(tpl.Id,new(){MaMau="SCHEDULE",TenMau="Lịch mới",TieuDe="New",NoiDung="<p>New</p>"},"tester",default);
        Check(tpl2.PhienBan==tpl.PhienBan+1&&(await repo.TemplateAsync(tpl.Id,default))!.TieuDe==tpl.TieuDe,"append-only template versions preserve used template");
        Check((await repo.TemplatesAsync(1,10,default)).All(t=>t.NoiDung.Length==0),"template list excludes large HTML bodies");
        var disposableTemplate=await repo.SaveTemplateAsync(new(){MaMau="DELETE_ME",TenMau="Delete me",TieuDe="Delete me",NoiDung="<p>Delete me</p>"},"tester",default);
        await repo.DeleteTemplateAsync(disposableTemplate.Id,"tester",default);
        Check(await repo.TemplateAsync(disposableTemplate.Id,default) is {IsActive:false}
            &&(await repo.TemplatesAsync(1,20,default)).All(t=>t.Id!=disposableTemplate.Id),"template delete deactivates and preserves history");
        EnqueueNotification Request(string key)=>new("000001","person@example.invalid","Person","Hi","<p>test</p>","TEST",null,"1",key,2);
        long a=await repo.EnqueueAsync(Request("idempotent"),default);
        Check(await repo.EnqueueAsync(Request("idempotent"),default)==a,"same enqueue key returns existing ID");
        await Reject(()=>repo.EnqueueAsync(Request("idempotent") with {Recipient="another@example.invalid"},default),"key collision with another snapshot rejected");
        long b=await repo.EnqueueAsync(Request("second"),default);
        var claims=await Task.WhenAll(repo.ClaimAsync("worker-a",120,default),repo.ClaimAsync("worker-b",120,default));
        Check(claims.All(x=>x.Count==1)&&claims.Select(x=>x[0].Id).Distinct().Count()==2,"concurrent workers cannot claim same leased row");
        var first=claims[0].Single();var worker=first.LockedBy!;
        await Reject(()=>repo.CompleteAsync(new(first.Id,"wrong-worker",first.SoLanThu,"SENT"),default),"wrong WorkerId fenced");
        await Reject(()=>repo.CompleteAsync(new(first.Id,worker,first.SoLanThu+1,"SENT"),default),"wrong attempt fenced");
        await repo.CompleteAsync(new(first.Id,worker,first.SoLanThu,"SENT","message-id"),default);
        Check((await repo.HistoryAsync(first.Id,1,50,default)).Single().TrangThai=="SENT","SMTP acceptance is SENT plus audit");
        var second=claims[1].Single();
        await Execute($"UPDATE dbo.ThongBaoOutbox SET LockedUntil=DATEADD(second,-1,SYSUTCDATETIME()) WHERE Id={second.Id};");
        await Reject(()=>repo.CompleteAsync(new(second.Id,second.LockedBy!,second.SoLanThu,"SENT"),default),"expired lease cannot complete");
        await repo.RecoverAsync(default);
        Check(await Count($"SELECT COUNT(*) FROM dbo.ThongBaoOutbox WHERE Id={second.Id} AND TrangThai='UNKNOWN';")==1,"expired lease recovered UNKNOWN without resend");
        await Reject(()=>repo.RetryAsync(second.Id,"tester","verify",default),"UNKNOWN cannot manually retry without reconciliation");
        await repo.ResolveAsync(second.Id,"tester",new(){Resolution="FAILED",Reason="Provider verified no acceptance"},default);
        await repo.RetryAsync(second.Id,"tester","retry after verification",default);
        Check((await repo.HistoryAsync(second.Id,1,50,default)).Any(h=>h.ErrorCode=="MANUAL_RETRY"),"manual retry has actor/reason audit");
        await repo.CancelAsync(second.Id,"tester","cancel requested",default);
        Check((await repo.HistoryAsync(second.Id,1,50,default)).First().TrangThai=="CANCELLED","cancel has audit");
        await Reject(()=>repo.CancelAsync(first.Id,"tester","cancel sent",default),"SENT cannot cancel");
        await Execute("INSERT dbo.ThongBaoOutbox(MaKenh,DiaChiNguoiNhan,LoaiNghiepVu,IdempotencyKey)VALUES('ZALO',N'person','TEST','zalo');");
        Check((await repo.ClaimAsync("email-worker",120,default)).Count==0,"Gmail worker never claims Zalo");
        long auditId=await repo.EnqueueAsync(Request("audit-failure"),default);var auditClaim=(await repo.ClaimAsync("audit-worker",120,default)).Single();
        await Execute("CREATE OR ALTER TRIGGER dbo.NotificationAuditFailure ON dbo.ThongBaoLichSu AFTER INSERT AS THROW 51080,N'Fixture audit failure.',1;");
        await Reject(()=>repo.CompleteAsync(new(auditId,"audit-worker",auditClaim.SoLanThu,"SENT"),default),"audit failure aborts complete transaction");
        Check(await Count($"SELECT COUNT(*) FROM dbo.ThongBaoOutbox WHERE Id={auditId} AND TrangThai='PROCESSING';")==1,"outbox state rolls back if audit insert fails");
        await Execute("DROP TRIGGER dbo.NotificationAuditFailure;");
        await repo.CompleteAsync(new(auditId,"audit-worker",auditClaim.SoLanThu,"FAILED",ErrorCode:"TEST"),default);
        var empty=await repo.ListAsync(new(){Page=999,PageSize=1},new(true),default);
        Check(empty.Items.Count==0&&empty.TotalRecords>0,"empty later page retains total");
        Check((await repo.ListAsync(new(),new(false,Employee:"000999"),default)).TotalRecords==0,"SQL employee scope enforced");
        Check(!await repo.AccessAsync(a,null,new(false,Department:"02"),default),"outbox without department cannot leak into HOD scope");
        await using(var uow=new UnitOfWorks(db))
        {await uow.BeginTransactionAsync();await repo.EnqueueAsync(Request("outer-rollback"),default,uow);await uow.RollbackAsync();}
        Check(await Count("SELECT COUNT(*) FROM dbo.ThongBaoOutbox WHERE IdempotencyKey='outer-rollback';")==0,"enqueue participates in caller transaction");
        var legacyTemplate=await repo.SaveTemplateAsync(new(){MaMau="LEGACY",TenMau="Legacy",TieuDe="Hello {{Name}}",NoiDung="<p>{{Name}}</p>"},"tester",default);
        var legacy=Request("legacy-render") with {Subject=null!,Html=null!,TemplateId=legacyTemplate.Id,PayloadJson="{\"Name\":\"<b>Legacy</b>\"}"};
        long legacyId=await repo.EnqueueAsync(legacy,default);
        var legacyOptions=new NotifyOptions(new(){Enabled=true});var legacyProvider=new FakeNotificationProvider{Error=new EmailDeliveryException("RETRY","TEMPORARY")};
        var dispatcher=new NotificationDispatcher(repo,legacyProvider,legacyOptions,NullLogger<NotificationDispatcher>.Instance,new NotificationTemplateRenderer());
        await dispatcher.CycleAsync("legacy-worker",default);
        var frozen=await repo.RenderedAsync(legacyId,default);
        Check(frozen is not null&&frozen.NoiDung!.Contains("&lt;b&gt;"),"legacy template/payload renders safely and freezes before SMTP");
        await Execute($"UPDATE dbo.ThongBaoMau SET NoiDung=N'<p>changed</p>',TieuDe=N'changed' WHERE Id={legacyTemplate.Id}; UPDATE dbo.ThongBaoOutbox SET ThoiGianGuiTiep=SYSUTCDATETIME() WHERE Id={legacyId};");
        legacyProvider.Error=null;await dispatcher.CycleAsync("legacy-worker",default);
        Check(legacyProvider.LastRequest!.HtmlBody==frozen!.NoiDung,"retry uses frozen content even if template changes externally");
        Check(await repo.EnqueueAsync(legacy,default)==legacyId,"rendering does not change original enqueue idempotency snapshot");
        await Reject(()=>repo.FreezeAsync(legacyId,"wrong-worker",99,"bad","<p>bad</p>",default),"render snapshot write fenced by lease and attempt");
        await Execute("""
            CREATE TABLE dbo.NhanVien(MaNhanVien char(6) PRIMARY KEY,Ho nvarchar(50),TenDem nvarchar(50),Ten nvarchar(50),Email nvarchar(100));
            CREATE TABLE dbo.CaLamViec(MaCa char(5) PRIMARY KEY,LoaiHinhLamViec char(1),KyHieuCa varchar(5));
            INSERT dbo.CaLamViec VALUES('M6','C','M'),('OFF','1','D');
            CREATE TABLE dbo.BoPhan(MaBoPhan char(2) PRIMARY KEY,TenBoPhan nvarchar(200));
            CREATE TABLE dbo.PhanCongCa(Id bigint NOT NULL,NgayLamViec date NOT NULL,MaNhanVien char(6) NOT NULL,MaBoPhan char(2),MaCa char(5),
                ThoiGianBatDau datetime,ThoiGianKetThuc datetime,IsLocked bit,TrangThai char(1),PRIMARY KEY(Id,NgayLamViec));
            INSERT dbo.BoPhan VALUES('01',N'Phòng một'),('02',N'Phòng hai');
            WITH n AS (SELECT 1 Id UNION ALL SELECT Id+1 FROM n WHERE Id<102)
            INSERT dbo.NhanVien SELECT RIGHT('000000'+CONVERT(varchar(6),Id),6),N'Nguyễn',N'Thị',CONVERT(nvarchar(10),Id),
             CASE WHEN Id=101 THEN NULL WHEN Id=102 THEN N'not-an-address' ELSE CONCAT('person',Id,'@example.invalid') END FROM n OPTION(MAXRECURSION 102);
            INSERT dbo.PhanCongCa SELECT CONVERT(bigint,MaNhanVien),'20261105',MaNhanVien,'01','M6','20261105 06:00','20261105 12:00',1,'1' FROM dbo.NhanVien;
            """);
        await Script("Sql/Notifications/Migrations/002_AttendancePublication.sql",false);
        var opts=new NotifyOptions(new(){ScheduleBaseUrl="https://hrms.example.invalid/schedule",AllowedLinkHosts=["hrms.example.invalid"]});
        var context=new HttpContextAccessor {HttpContext=new DefaultHttpContext {User=new(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"publisher"),new Claim(ClaimTypes.Role,"0")},"test"))}};
        var renderer=new NotificationTemplateRenderer();
        async Task<PublicationResult> Publish(string key)
        {
            await using var uow=new UnitOfWorks(db);
            var service=new NotificationPublicationService(repo,repo,uow,context,opts,renderer,NullLogger<NotificationPublicationService>.Instance);
            return await service.PublishAsync(new(){MaBoPhan="01",TuNgay=new(2026,11,5),DenNgay=new(2026,11,11),MauId=tpl.Id,RequestId=key},default);
        }
        var publication=await Publish("publication-001");
        Check(publication.SoThongBao==100&&publication.SoBoQua==2&&publication.PhienBan==1,"publish 100 employees, skip missing/invalid email snapshots");
        Check((await repo.StatisticsAsync(publication.DotGuiId,default))!.TongNguoiNhan==100,"batch statistics source of truth");
        var replay=await Publish("publication-001");
        Check(replay.Replay&&replay.VersionId==publication.VersionId&&await Count($"SELECT COUNT(*) FROM dbo.ThongBaoOutbox WHERE DotGuiId={publication.DotGuiId};")==100,"same request/version cannot re-enqueue");
        var view=await repo.GetAsync(publication.PublicationId,1,new(false,Employee:"000001"),default);
        Check(view!.Schedules.Count==1&&view.Schedules[0].MaNhanVien=="000001","published schedule link exposes only employee's own snapshot");
        Check(await repo.GetAsync(publication.PublicationId,1,new(false,Department:"02"),default) is null,"other department cannot read published snapshot");
        await Execute("UPDATE dbo.PhanCongCa SET ThoiGianBatDau='20261105 07:00' WHERE MaNhanVien='000001';");
        var v2=await Publish("publication-002");
        Check(v2.PublicationId==publication.PublicationId&&v2.PhienBan==2&&v2.SoThongBao==100,"new explicit publication creates new version and notification keys");
        Check(await Count($"SELECT COUNT(*) FROM dbo.ThongBaoOutbox WHERE DotGuiId={publication.DotGuiId} AND TrangThai='CANCELLED';")==100,"new version cancels only old pending emails");
        Check((await repo.GetAsync(publication.PublicationId,1,new(false,Employee:"000001"),default))!.Schedules.Single().ThoiGianBatDau.Hour==6,"old publication never re-renders from edited schedule");
        await Execute("CREATE OR ALTER TRIGGER dbo.PublicationOutboxFailure ON dbo.ThongBaoOutbox AFTER INSERT AS THROW 51081,N'Fixture enqueue failure.',1;");
        await Reject(()=>Publish("publication-003"),"publication enqueue failure aborts entire transaction");
        Check(await Count("SELECT COUNT(*) FROM dbo.ThongBaoLichCongPhienBan;")==2,"failed enqueue leaves no published version");
        await Execute("DROP TRIGGER dbo.PublicationOutboxFailure;");
        await Execute("UPDATE dbo.PhanCongCa SET IsLocked=0 WHERE MaNhanVien='000001';");
        await Reject(()=>Publish("publication-004"),"unapproved schedules cannot publish");
        Check(await Count("SELECT COUNT(*) FROM dbo.ThongBaoLichCongPhienBan;")==2,"failed publication leaves no batch/version");
        await Execute("INSERT dbo.PhanCongCa VALUES(1001,'20261105','000001','02','M6','20261105 06:00','20261105 12:00',1,'1'); INSERT dbo.PhanCongCa VALUES(1002,'20261106','000001','02','OFF','20261106','20261106',0,'1');");
        context.HttpContext!.User=new(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"hod"),new Claim(ClaimTypes.Role,"4"),new Claim("MaBoPhan","02"),new Claim("permission","NOTIFICATION_SEND")},"test"));
        await using(var oneUow=new UnitOfWorks(db))
        {
            var publisher=new NotificationPublicationService(repo,repo,oneUow,context,opts,renderer,NullLogger<NotificationPublicationService>.Instance);
            var single=await publisher.PublishAsync(new(){MaBoPhan="02",TuNgay=new(2026,11,5),DenNgay=new(2026,11,11),MauId=tpl.Id,RequestId="single-person-publish"},default);
            Check(single.SoThongBao==1&&single.PhienBan==1,"HOD publishes own department, one email per person despite multiple days");
            Check((await repo.GetAsync(single.PublicationId,1,new(false,Employee:"000001"),default))!.Schedules.Count==2,"administrative off days mirror existing approval exclusion and remain in snapshot");
            try{await publisher.PublishAsync(new(){MaBoPhan="01",TuNgay=new(2026,11,5),DenNgay=new(2026,11,11),MauId=tpl.Id,RequestId="wrong-department"},default);throw new Exception("Expected department rejection");}
            catch(HrmsApi.Common.BusinessException ex)when(ex.Message=="FORBIDDEN"){Check(true,"HOD cannot publish another department");}
        }
        await Script("Sql/Notifications/Migrations/002_AttendancePublication.rollback.sql",false);
        await Script("Sql/Notifications/Migrations/001_NotificationRuntime.rollback.sql",false);
        await Script("Sql/Notifications/Migrations/003_OptionalQueueIndexes.rollback.sql",false);
        Check(!await repo.ReadyAsync(default),"rollback disables runtime while retaining data");
        Check(await Count("SELECT COUNT(*) FROM dbo.ThongBaoOutbox;")>200,"rollback preserves outbox and publication history");
        Console.WriteLine($"ALL {passed} NOTIFICATION SQL CHECKS PASSED (private LocalDB; no SMTP)");
    }
}
