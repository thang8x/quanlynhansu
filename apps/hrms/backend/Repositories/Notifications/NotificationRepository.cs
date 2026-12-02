using System.Data;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.Notifications;

public sealed partial class NotificationRepository(IDbHelper db,IConfiguration configuration):INotificationRepository
{
    private readonly int _timeout=configuration.GetValue<int?>(DatabaseDefaults.CommandTimeoutKey)??DatabaseDefaults.CommandTimeoutSeconds;
    private static SqlParameter P(string name,SqlDbType type,object? value,int size=0)=>new(name,type){Value=value??DBNull.Value,Size=size,Scale=type==SqlDbType.DateTime2?(byte)3:(byte)0};
    private static SqlParameter V(string name,object? value,int size)=>P(name,SqlDbType.VarChar,value,size);
    private static SqlParameter N(string name,object? value,int size)=>P(name,SqlDbType.NVarChar,value,size);
    private static SqlParameter L(string name,long? value)=>P(name,SqlDbType.BigInt,value);
    private static SqlParameter I(string name,int value)=>P(name,SqlDbType.Int,value);
    private async Task<T> Run<T>(string operation,CancellationToken ct,Func<SqlCommand,Task<T>> action,SqlParameter[] parameters,IUnitOfWorks? uow=null)
    {
        if(uow is not null&&(uow.Connection is null||uow.Transaction is null||!ReferenceEquals(uow.Transaction.Connection,uow.Connection)))throw new InvalidOperationException("Notification transaction required");
        var connection=uow?.Connection??await db.CreateConnectionAsync(ct);
        try
        {
            await using var command=new SqlCommand("dbo.SpThongBao_"+operation,connection,uow?.Transaction){CommandType=CommandType.StoredProcedure,CommandTimeout=_timeout};
            command.Parameters.AddRange(parameters);return await action(command);
        }
        finally {if(uow is null)await connection.DisposeAsync();}
    }
    private async Task<T> RunText<T>(string sql,CancellationToken ct,Func<SqlCommand,Task<T>> action,SqlParameter[] parameters)
    {
        var connection=await db.CreateConnectionAsync(ct);
        try
        {
            await using var command=new SqlCommand(sql,connection){CommandType=CommandType.Text,CommandTimeout=_timeout};
            command.Parameters.AddRange(parameters);
            return await action(command);
        }
        finally {await connection.DisposeAsync();}
    }
    private Task<List<T>> Read<T>(string op,CancellationToken ct,params SqlParameter[] parameters) where T:new()=>Run(op,ct,async command=>
    {await using var reader=await command.ExecuteReaderAsync(ct);var rows=await reader.MapToListAsync<T>(ct);foreach(var row in rows)NormalizeUtc(row);return rows;},parameters);
    private Task<List<T>> ReadText<T>(string sql,CancellationToken ct,params SqlParameter[] parameters) where T:new()=>RunText(sql,ct,async command=>
    {await using var reader=await command.ExecuteReaderAsync(ct);var rows=await reader.MapToListAsync<T>(ct);foreach(var row in rows)NormalizeUtc(row);return rows;},parameters);
    private static DateTime Utc(DateTime value)=>DateTime.SpecifyKind(value,DateTimeKind.Utc);
    private static void NormalizeUtc(object? row)
    {
        if(row is OutboxItem o){o.CreatedAt=Utc(o.CreatedAt);o.ThoiGianGuiTiep=Utc(o.ThoiGianGuiTiep);o.SentAt=o.SentAt.HasValue?Utc(o.SentAt.Value):null;o.LockedUntil=o.LockedUntil.HasValue?Utc(o.LockedUntil.Value):null;}
        if(row is NotificationHistory h){h.StartedAt=Utc(h.StartedAt);h.FinishedAt=h.FinishedAt.HasValue?Utc(h.FinishedAt.Value):null;}
        if(row is ThongBaoCauHinh c){c.CreatedAt=Utc(c.CreatedAt);c.UpdatedAt=c.UpdatedAt.HasValue?Utc(c.UpdatedAt.Value):null;}
        if(row is NotificationTemplate t){t.CreatedAt=Utc(t.CreatedAt);t.UpdatedAt=t.UpdatedAt.HasValue?Utc(t.UpdatedAt.Value):null;}
    }
    private Task<long> Scalar(string op,CancellationToken ct,SqlParameter[] parameters,IUnitOfWorks? uow=null)=>Run(op,ct,async command=>Convert.ToInt64(await command.ExecuteScalarAsync(ct)),parameters,uow);
    private async Task Execute(string op,CancellationToken ct,SqlParameter[] parameters,IUnitOfWorks? uow=null)=>await Run(op,ct,command=>command.ExecuteNonQueryAsync(ct),parameters,uow);
    public async Task<bool> ReadyAsync(CancellationToken ct)
    {
        return true;
    }
        private const string ChannelConfigColumns="Id,MaKenh,Provider,TenHienThi,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled,CreatedAt,UpdatedAt,RowVersion";
        public async Task<EmailConfig?> ConfigAsync(CancellationToken ct)=>(await ReadText<EmailConfig>(
                "SELECT Id,Provider,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled,RowVersion FROM dbo.ThongBaoCauHinh WHERE MaKenh=@MaKenh;",
                ct,V("@MaKenh",NotificationConstants.Email,20))).SingleOrDefault();
        public async Task<EmailConfig> SaveConfigAsync(EmailConfigInput x,string actor,CancellationToken ct)
        {
                const string sql="""
                        SET NOCOUNT ON; SET XACT_ABORT ON;
                        DECLARE @Id bigint,@CurrentRowVersion binary(8);
                        BEGIN TRY
                            BEGIN TRANSACTION;
                            SELECT @Id=Id,@CurrentRowVersion=RowVersion FROM dbo.ThongBaoCauHinh WITH(UPDLOCK,HOLDLOCK) WHERE MaKenh=@MaKenh;
                            IF (@Id IS NULL AND @ExpectedRowVersion IS NOT NULL) OR (@Id IS NOT NULL AND (@ExpectedRowVersion IS NULL OR @CurrentRowVersion<>@ExpectedRowVersion))
                                THROW 51033,N'Configuration rowversion conflict.',1;
                            IF @Id IS NULL
                            BEGIN
                                INSERT dbo.ThongBaoCauHinh(MaKenh,Provider,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled)
                                VALUES(@MaKenh,@Provider,@SenderEmail,@SenderName,@SmtpHost,@SmtpPort,@UseStartTls,@SecretReference,@BatchSize,@MaxRetry,@DelayBetweenMessagesMs,@IsEnabled);
                                SET @Id=CONVERT(bigint,SCOPE_IDENTITY());
                                INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'EMAIL_CONFIG_CREATED',@Id);
                            END
                            ELSE
                            BEGIN
                                UPDATE dbo.ThongBaoCauHinh SET Provider=@Provider,SenderEmail=@SenderEmail,SenderName=@SenderName,SmtpHost=@SmtpHost,SmtpPort=@SmtpPort,
                                    UseStartTls=@UseStartTls,SecretReference=@SecretReference,BatchSize=@BatchSize,MaxRetry=@MaxRetry,
                                    DelayBetweenMessagesMs=@DelayBetweenMessagesMs,IsEnabled=@IsEnabled,UpdatedAt=SYSUTCDATETIME() WHERE Id=@Id;
                                INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'EMAIL_CONFIG_UPDATED',@Id);
                            END;
                            COMMIT;
                            SELECT Id,Provider,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled,RowVersion
                            FROM dbo.ThongBaoCauHinh WHERE Id=@Id;
                        END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
                        """;
                return (await ReadText<EmailConfig>(sql,ct,V("@MaKenh",NotificationConstants.Email,20),V("@Provider",NotificationConstants.Provider,50),
                        N("@SenderEmail",x.SenderEmail,256),N("@SenderName",x.SenderName,200),V("@SmtpHost","smtp.gmail.com",255),P("@SmtpPort",SqlDbType.Int,587),
                        P("@UseStartTls",SqlDbType.Bit,true),N("@SecretReference","Notification__Email__AppPassword",300),I("@BatchSize",x.BatchSize),I("@MaxRetry",x.MaxRetry),
                        I("@DelayBetweenMessagesMs",x.DelayBetweenMessagesMs),P("@IsEnabled",SqlDbType.Bit,x.IsEnabled),P("@ExpectedRowVersion",SqlDbType.Binary,x.ExpectedRowVersion,8),N("@Actor",actor,100))).Single();
        }
        public Task<List<ThongBaoCauHinh>> ChannelConfigsAsync(string? maKenh,CancellationToken ct)=>ReadText<ThongBaoCauHinh>(
                $"SELECT {ChannelConfigColumns} FROM dbo.ThongBaoCauHinh WHERE @MaKenh IS NULL OR MaKenh=@MaKenh ORDER BY MaKenh,Id;",ct,V("@MaKenh",maKenh,20));
    public async Task<ThongBaoCauHinh?> ChannelConfigAsync(long id,CancellationToken ct)
    {
                return (await ReadText<ThongBaoCauHinh>($"SELECT {ChannelConfigColumns} FROM dbo.ThongBaoCauHinh WHERE Id=@Id;",ct,L("@Id",id))).SingleOrDefault();
    }
    public async Task<ThongBaoCauHinh> CreateChannelConfigAsync(ThongBaoCauHinhInput x,string actor,CancellationToken ct)
    {
                const string sql="""
                        SET NOCOUNT ON; SET XACT_ABORT ON;
                        DECLARE @Id bigint;
                        BEGIN TRY
                            BEGIN TRANSACTION;
                            INSERT dbo.ThongBaoCauHinh(MaKenh,Provider,TenHienThi,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled)
                            VALUES(@MaKenh,@Provider,@TenHienThi,@SenderEmail,@SenderName,@SmtpHost,@SmtpPort,@UseStartTls,@SecretReference,@BatchSize,@MaxRetry,@DelayBetweenMessagesMs,@IsEnabled);
                            SET @Id=CONVERT(bigint,SCOPE_IDENTITY());
                            INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'CONFIG_CREATED',@Id);
                            COMMIT;
                              SELECT Id,MaKenh,Provider,TenHienThi,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled,CreatedAt,UpdatedAt,RowVersion
                              FROM dbo.ThongBaoCauHinh WHERE Id=@Id;
                        END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
                        """;
                return (await ReadText<ThongBaoCauHinh>(sql,ct,[..ChannelConfigParameters(x),N("@Actor",actor,100)])).Single();
    }
    public async Task<ThongBaoCauHinh> UpdateChannelConfigAsync(long id,ThongBaoCauHinhInput x,string actor,CancellationToken ct)
    {
                const string sql="""
                        SET NOCOUNT ON; SET XACT_ABORT ON;
                        DECLARE @CurrentRowVersion binary(8);
                        BEGIN TRY
                            BEGIN TRANSACTION;
                            SELECT @CurrentRowVersion=RowVersion FROM dbo.ThongBaoCauHinh WITH(UPDLOCK,HOLDLOCK) WHERE Id=@Id;
                            IF @CurrentRowVersion IS NULL THROW 51032,N'Configuration not found.',1;
                            IF @CurrentRowVersion<>@ExpectedRowVersion THROW 51033,N'Configuration rowversion conflict.',1;
                            UPDATE dbo.ThongBaoCauHinh SET MaKenh=@MaKenh,Provider=@Provider,TenHienThi=@TenHienThi,SenderEmail=@SenderEmail,SenderName=@SenderName,
                                SmtpHost=@SmtpHost,SmtpPort=@SmtpPort,UseStartTls=@UseStartTls,SecretReference=@SecretReference,BatchSize=@BatchSize,
                                MaxRetry=@MaxRetry,DelayBetweenMessagesMs=@DelayBetweenMessagesMs,IsEnabled=@IsEnabled,UpdatedAt=SYSUTCDATETIME() WHERE Id=@Id;
                            INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'CONFIG_UPDATED',@Id);
                            COMMIT;
                              SELECT Id,MaKenh,Provider,TenHienThi,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled,CreatedAt,UpdatedAt,RowVersion
                              FROM dbo.ThongBaoCauHinh WHERE Id=@Id;
                        END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
                        """;
                return (await ReadText<ThongBaoCauHinh>(sql,ct,[L("@Id",id),..ChannelConfigParameters(x),
                        P("@ExpectedRowVersion",SqlDbType.Binary,x.ExpectedRowVersion,8),N("@Actor",actor,100)])).Single();
    }
        public async Task DeleteChannelConfigAsync(long id,string actor,CancellationToken ct)
        {
                const string sql="""
                        SET NOCOUNT ON; SET XACT_ABORT ON;
                        BEGIN TRY
                            BEGIN TRANSACTION;
                            IF NOT EXISTS(SELECT 1 FROM dbo.ThongBaoCauHinh WITH(UPDLOCK,HOLDLOCK) WHERE Id=@Id) THROW 51032,N'Configuration not found.',1;
                            INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'CONFIG_DELETED',@Id);
                            DELETE dbo.ThongBaoCauHinh WHERE Id=@Id;
                            COMMIT;
                        END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
                        """;
                await RunText(sql,ct,async command=>await command.ExecuteNonQueryAsync(ct),[L("@Id",id),N("@Actor",actor,100)]);
        }
    private static SqlParameter[] ChannelConfigParameters(ThongBaoCauHinhInput x)=>[
        V("@MaKenh",x.MaKenh,20),V("@Provider",x.Provider,50),N("@TenHienThi",x.TenHienThi,200),N("@SenderEmail",x.SenderEmail,256),
        N("@SenderName",x.SenderName,200),V("@SmtpHost",x.SmtpHost,255),P("@SmtpPort",SqlDbType.Int,x.SmtpPort),P("@UseStartTls",SqlDbType.Bit,x.UseStartTls),
        N("@SecretReference",x.SecretReference,300),I("@BatchSize",x.BatchSize),I("@MaxRetry",x.MaxRetry),I("@DelayBetweenMessagesMs",x.DelayBetweenMessagesMs),P("@IsEnabled",SqlDbType.Bit,x.IsEnabled)];
    public Task<List<NotificationTemplate>> TemplatesAsync(int page,int pageSize,CancellationToken ct)=>ReadText<NotificationTemplate>(
        "SELECT Id,MaMau,MaKenh,TenMau,TieuDe,CAST(N'' AS nvarchar(max)) NoiDung,PhienBan,IsActive,CreatedAt,UpdatedAt FROM dbo.ThongBaoMau WHERE MaKenh=@MaKenh AND IsActive=1 ORDER BY Id DESC OFFSET (CONVERT(bigint,@Page)-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;",
        ct,V("@MaKenh",NotificationConstants.Email,20),I("@Page",page),I("@PageSize",pageSize));
    public async Task<NotificationTemplate?> TemplateAsync(long id,CancellationToken ct)=>(await ReadText<NotificationTemplate>(
        "SELECT Id,MaMau,MaKenh,TenMau,TieuDe,NoiDung,PhienBan,IsActive,CreatedAt,UpdatedAt FROM dbo.ThongBaoMau WHERE Id=@Id AND MaKenh=@MaKenh;",
        ct,L("@Id",id),V("@MaKenh",NotificationConstants.Email,20))).SingleOrDefault();
    public async Task<NotificationTemplate> SaveTemplateAsync(TemplateInput x,string actor,CancellationToken ct)
    {
        const string sql="""
            SET NOCOUNT ON; SET XACT_ABORT ON;
            DECLARE @Id bigint,@Version int;
            BEGIN TRY
              BEGIN TRANSACTION;
              SELECT @Version=ISNULL(MAX(PhienBan),0)+1 FROM dbo.ThongBaoMau WITH(UPDLOCK,HOLDLOCK) WHERE MaMau=@MaMau AND MaKenh=@MaKenh;
              INSERT dbo.ThongBaoMau(MaMau,MaKenh,TenMau,TieuDe,NoiDung,PhienBan)VALUES(@MaMau,@MaKenh,@TenMau,@TieuDe,@NoiDung,@Version);
              SET @Id=CONVERT(bigint,SCOPE_IDENTITY());
              INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'EMAIL_TEMPLATE_VERSION_CREATED',@Id);
              COMMIT;
              SELECT Id,MaMau,MaKenh,TenMau,TieuDe,NoiDung,PhienBan,IsActive,CreatedAt,UpdatedAt FROM dbo.ThongBaoMau WHERE Id=@Id;
            END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
            """;
        return (await ReadText<NotificationTemplate>(sql,ct,V("@MaMau",x.MaMau,80),V("@MaKenh",NotificationConstants.Email,20),
            N("@TenMau",x.TenMau,200),N("@TieuDe",x.TieuDe,300),N("@NoiDung",x.NoiDung,-1),N("@Actor",actor,100))).Single();
    }
    public async Task<NotificationTemplate> UpdateTemplateAsync(long id,TemplateInput x,string actor,CancellationToken ct)
    {
        const string sql="""
            SET NOCOUNT ON; SET XACT_ABORT ON;
            DECLARE @SourceMaMau varchar(80),@Version int,@NewId bigint;
            BEGIN TRY
              BEGIN TRANSACTION;
              SELECT @SourceMaMau=MaMau FROM dbo.ThongBaoMau WITH(UPDLOCK,HOLDLOCK) WHERE Id=@Id AND MaKenh=@MaKenh AND IsActive=1;
              IF @SourceMaMau IS NULL THROW 51032,N'Template not found.',1;
              IF @SourceMaMau<>@MaMau THROW 51031,N'Template code cannot be changed.',1;
              SELECT @Version=ISNULL(MAX(PhienBan),0)+1 FROM dbo.ThongBaoMau WITH(UPDLOCK,HOLDLOCK) WHERE MaMau=@MaMau AND MaKenh=@MaKenh;
              INSERT dbo.ThongBaoMau(MaMau,MaKenh,TenMau,TieuDe,NoiDung,PhienBan)VALUES(@MaMau,@MaKenh,@TenMau,@TieuDe,@NoiDung,@Version);
              SET @NewId=CONVERT(bigint,SCOPE_IDENTITY());
              INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'EMAIL_TEMPLATE_VERSION_UPDATED',@NewId);
              COMMIT;
              SELECT Id,MaMau,MaKenh,TenMau,TieuDe,NoiDung,PhienBan,IsActive,CreatedAt,UpdatedAt FROM dbo.ThongBaoMau WHERE Id=@NewId;
            END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
            """;
        return (await ReadText<NotificationTemplate>(sql,ct,L("@Id",id),V("@MaMau",x.MaMau,80),V("@MaKenh",NotificationConstants.Email,20),
            N("@TenMau",x.TenMau,200),N("@TieuDe",x.TieuDe,300),N("@NoiDung",x.NoiDung,-1),N("@Actor",actor,100))).Single();
    }
    public async Task DeleteTemplateAsync(long id,string actor,CancellationToken ct)
    {
        const string sql="""
            SET NOCOUNT ON; SET XACT_ABORT ON;
            BEGIN TRY
              BEGIN TRANSACTION;
              UPDATE dbo.ThongBaoMau SET IsActive=0,UpdatedAt=SYSUTCDATETIME() WHERE Id=@Id AND MaKenh=@MaKenh AND IsActive=1;
              IF @@ROWCOUNT=0 THROW 51032,N'Template not found.',1;
              INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,'EMAIL_TEMPLATE_DELETED',@Id);
              COMMIT;
            END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
            """;
        await RunText(sql,ct,async command=>await command.ExecuteNonQueryAsync(ct),
            [L("@Id",id),V("@MaKenh",NotificationConstants.Email,20),N("@Actor",actor,100)]);
    }
    public Task<NotificationPage> ListAsync(NotificationFilter f,NotificationScope scope,CancellationToken ct)=>Run("DanhSach",ct,async command=>
    {
        await using var reader=await command.ExecuteReaderAsync(ct);var rows=await reader.MapToListAsync<OutboxItem>(ct);foreach(var row in rows)NormalizeUtc(row);
        await reader.NextResultAsync(ct);await reader.ReadAsync(ct);long total=reader.GetInt64(0);
        return new NotificationPage(f.Page,f.PageSize,total,rows);
    },[V("@TrangThai",f.TrangThai,20),V("@MaKenh",f.MaKenh,20),N("@MaNhanVien",scope.Employee??f.MaNhanVien,100),L("@DotGuiId",f.DotGuiId),I("@Page",f.Page),I("@PageSize",f.PageSize),N("@MaBoPhan",scope.Department,100)]);
    public async Task<bool> AccessAsync(long? outbox,long? batch,NotificationScope scope,CancellationToken ct)=>await Scalar("Access",ct,
        [L("@OutboxId",outbox),L("@DotGuiId",batch),P("@Global",SqlDbType.Bit,scope.Global),N("@MaBoPhan",scope.Department,100),N("@MaNhanVien",scope.Employee,100)])==1;
    public Task<List<NotificationHistory>> HistoryAsync(long id,int page,int pageSize,CancellationToken ct)=>Read<NotificationHistory>("LichSu",ct,L("@OutboxId",id),I("@Page",page),I("@PageSize",pageSize));
    public async Task<BatchStatistics?> StatisticsAsync(long batch,CancellationToken ct)=>(await Read<BatchStatistics>("ThongKe",ct,L("@DotGuiId",batch),P("@UpdateCounters",SqlDbType.Bit,true))).SingleOrDefault();
    public Task RetryAsync(long id,string actor,string reason,CancellationToken ct)=>Execute("Retry",ct,[L("@OutboxId",id),N("@RequestedBy",actor,100),P("@ResetAttempts",SqlDbType.Bit,true),N("@Reason",reason,2000)]);
    public Task CancelAsync(long id,string actor,string reason,CancellationToken ct)=>Execute("Cancel",ct,[L("@OutboxId",id),N("@RequestedBy",actor,100),N("@Reason",reason,2000)]);
    public Task ResolveAsync(long id,string actor,ResolveInput x,CancellationToken ct)=>Execute("ResolveUnknown",ct,[L("@OutboxId",id),V("@Resolution",x.Resolution,20),N("@ResolvedBy",actor,100),N("@Reason",x.Reason,2000),N("@ProviderMessageId",x.ProviderMessageId,300)]);
    public Task<List<OutboxItem>> ClaimAsync(string worker,int seconds,CancellationToken ct)=>Read<OutboxItem>("ClaimBatch",ct,I("@BatchSize",1),N("@WorkerId",worker,100),I("@LockSeconds",seconds),V("@MaKenh","EMAIL",20));
    public async Task<OutboxItem?> RenderedAsync(long id,CancellationToken ct)=>(await Read<OutboxItem>("GetRendered",ct,L("@OutboxId",id))).SingleOrDefault();
    public async Task<OutboxItem> FreezeAsync(long id,string worker,int attempt,string subject,string html,CancellationToken ct)=>(await Read<OutboxItem>("FreezeSnapshot",ct,
        L("@OutboxId",id),N("@WorkerId",worker,100),I("@ExpectedAttempt",attempt),N("@Subject",subject,300),N("@Html",html,-1))).Single();
    public Task CompleteAsync(NotificationCompletion c,CancellationToken ct)=>Execute("Complete",ct,[L("@OutboxId",c.OutboxId),N("@WorkerId",c.WorkerId,100),I("@ExpectedAttempt",c.ExpectedAttempt),V("@Result",c.Result,20),V("@Provider",NotificationConstants.Provider,50),N("@ProviderMessageId",c.ProviderMessageId,300),V("@ErrorCode",c.ErrorCode,100),N("@ErrorMessage",c.ErrorMessage,2000),I("@RetryDelaySeconds",c.RetryDelaySeconds),I("@DurationMs",c.DurationMs)]);
    public Task RecoverAsync(CancellationToken ct)=>Execute("Recover",ct,[I("@BatchSize",100)]);
    public Task CancelSupersededAsync(string type,string reference,string version,IUnitOfWorks uow,CancellationToken ct)=>Execute("CancelSuperseded",ct,[V("@LoaiNghiepVu",type,50),N("@MaThamChieu",reference,100),N("@KeepVersion",version,50)],uow);
    public Task<long> EnqueueAsync(EnqueueNotification x,CancellationToken ct,IUnitOfWorks? uow=null)=>Scalar("Enqueue",ct,[L("@DotGuiId",x.BatchId),L("@MauId",x.TemplateId),N("@MaNhanVien",x.Employee,100),V("@MaKenh","EMAIL",20),N("@DiaChiNguoiNhan",x.Recipient,320),N("@TenNguoiNhan",x.RecipientName,200),N("@TieuDe",x.Subject,300),N("@NoiDung",x.Html,-1),N("@PayloadJson",x.PayloadJson,-1),V("@LoaiNghiepVu",x.BusinessType,50),N("@MaThamChieu",x.Reference,100),N("@PhienBanNghiepVu",x.Version,50),V("@IdempotencyKey",x.Key,200),I("@MaxRetry",x.MaxRetry),P("@ThoiGianGuiTiep",SqlDbType.DateTime2,null)],uow);
}
