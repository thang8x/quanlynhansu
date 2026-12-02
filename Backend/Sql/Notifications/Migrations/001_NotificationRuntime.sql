-- REVIEW BEFORE DEPLOYMENT. Never executed by startup. Disable email workers before applying.
-- Run in HRMS (or an isolated test database). Atomic forward migration; no data deletion.
SET XACT_ABORT ON;
BEGIN TRY
 BEGIN TRANSACTION;
 IF OBJECT_ID('dbo.ThongBaoOutbox','U') IS NULL OR OBJECT_ID('dbo.ThongBaoCauHinh','U') IS NULL
 OR OBJECT_ID('dbo.ThongBaoMau','U') IS NULL OR OBJECT_ID('dbo.ThongBaoDotGui','U') IS NULL OR OBJECT_ID('dbo.ThongBaoLichSu','U') IS NULL
 THROW 51090,N'Notification V1 schema required.',1;
 IF OBJECT_ID('dbo.ThongBaoQuanTriAudit','U') IS NULL
 CREATE TABLE dbo.ThongBaoQuanTriAudit(Id bigint IDENTITY PRIMARY KEY,Actor nvarchar(100) NOT NULL,Operation varchar(60) NOT NULL,TargetId bigint NOT NULL,CreatedAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME());
 IF OBJECT_ID('dbo.ThongBaoEmailSnapshot','U') IS NULL
 CREATE TABLE dbo.ThongBaoEmailSnapshot(OutboxId bigint PRIMARY KEY REFERENCES dbo.ThongBaoOutbox(Id),TieuDe nvarchar(300) NOT NULL,NoiDung nvarchar(max) NOT NULL,CreatedAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME());
EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_ClaimBatch
    @BatchSize INT = 20,
    @WorkerId NVARCHAR(100),
    @LockSeconds INT = 120,
    @MaKenh VARCHAR(20) = ''EMAIL''
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @MaKenh IS NULL OR @MaKenh<>''EMAIL'' OR @BatchSize NOT BETWEEN 1 AND 1000 OR @LockSeconds NOT BETWEEN 10 AND 3600
       OR NULLIF(LTRIM(RTRIM(@WorkerId)),N'''') IS NULL
        THROW 51001, N''Invalid claim parameters.'', 1;
    DECLARE @Now DATETIME2(3) = SYSUTCDATETIME();
    ;WITH q AS
    (
        SELECT TOP (@BatchSize) *
        FROM dbo.ThongBaoOutbox WITH (UPDLOCK, READPAST, READCOMMITTEDLOCK, ROWLOCK)
        WHERE MaKenh=''EMAIL'' AND TrangThai = ''PENDING'' AND ThoiGianGuiTiep <= @Now
          AND SoLanThu <= MaxRetry
        ORDER BY ThoiGianGuiTiep, Id
    )
    UPDATE q SET TrangThai=''PROCESSING'', LockedBy=@WorkerId,
        LockedUntil=DATEADD(SECOND,@LockSeconds,@Now),
        SoLanThu=SoLanThu+1, UpdatedAt=@Now
    OUTPUT inserted.Id, inserted.DotGuiId, inserted.MauId,
           inserted.MaNhanVien, inserted.MaKenh, inserted.DiaChiNguoiNhan,
           inserted.TenNguoiNhan, inserted.TieuDe, inserted.NoiDung,
           inserted.PayloadJson, inserted.SoLanThu, inserted.MaxRetry,
           inserted.LockedBy, inserted.LockedUntil;
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Complete
    @OutboxId BIGINT,
    @WorkerId NVARCHAR(100),
    @ExpectedAttempt INT,
    @Result VARCHAR(20),
    @Provider VARCHAR(50) = NULL,
    @ProviderMessageId NVARCHAR(300) = NULL,
    @ErrorCode VARCHAR(100) = NULL,
    @ErrorMessage NVARCHAR(2000) = NULL,
    @RetryDelaySeconds INT = 60,
    @DurationMs INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Result NOT IN (''SENT'',''FAILED'',''RETRY'',''UNKNOWN'') OR @Result IS NULL
       OR @ExpectedAttempt < 1 OR @RetryDelaySeconds NOT BETWEEN 0 AND 86400
       OR (@DurationMs IS NOT NULL AND @DurationMs < 0)
        THROW 51002, N''Invalid completion parameters.'', 1;
    DECLARE @Now DATETIME2(3)=SYSUTCDATETIME(), @Attempt INT, @MaxRetry INT,
            @Status VARCHAR(20), @DotGuiId BIGINT;
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @Attempt=SoLanThu, @MaxRetry=MaxRetry, @DotGuiId=DotGuiId
        FROM dbo.ThongBaoOutbox WITH (UPDLOCK, HOLDLOCK)
        WHERE Id=@OutboxId AND TrangThai=''PROCESSING''
          AND LockedBy=@WorkerId AND SoLanThu=@ExpectedAttempt AND LockedUntil>@Now;
        IF @Attempt IS NULL
            THROW 51003, N''Claim no longer owned or attempt mismatched.'', 1;
        SET @Status=CASE WHEN @Result=''RETRY'' AND @Attempt<=@MaxRetry THEN ''PENDING''
                         WHEN @Result=''RETRY'' THEN ''FAILED'' ELSE @Result END;
        UPDATE dbo.ThongBaoOutbox
        SET TrangThai=@Status,
            ThoiGianGuiTiep=CASE WHEN @Status=''PENDING'' THEN DATEADD(SECOND,@RetryDelaySeconds,@Now)
                                  ELSE ThoiGianGuiTiep END,
            LockedBy=NULL, LockedUntil=NULL, UpdatedAt=@Now,
            SentAt=CASE WHEN @Status=''SENT'' THEN @Now ELSE SentAt END,
            ProviderMessageId=CASE WHEN @Status=''SENT'' THEN @ProviderMessageId ELSE ProviderMessageId END,
            LastErrorCode=CASE WHEN @Status=''SENT'' THEN NULL ELSE @ErrorCode END,
            LastErrorMessage=CASE WHEN @Status=''SENT'' THEN NULL ELSE @ErrorMessage END
        WHERE Id=@OutboxId;
        INSERT dbo.ThongBaoLichSu
          (OutboxId,LanThu,TrangThai,Provider,ProviderMessageId,ErrorCode,ErrorMessage,StartedAt,FinishedAt,DurationMs)
        VALUES
          (@OutboxId,@Attempt,CASE WHEN @Result=''RETRY'' THEN ''FAILED'' ELSE @Status END,
           @Provider,@ProviderMessageId,@ErrorCode,@ErrorMessage,
           CASE WHEN @DurationMs IS NOT NULL THEN DATEADD(MILLISECOND,-@DurationMs,@Now) ELSE @Now END,
           @Now,@DurationMs);
        COMMIT TRANSACTION;
        SELECT @OutboxId AS OutboxId,@Status AS TrangThai,@Attempt AS SoLanThu;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT>0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Retry
 @OutboxId bigint,@RequestedBy nvarchar(100),@ResetAttempts bit=1,@Reason nvarchar(2000)=NULL
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF NULLIF(LTRIM(RTRIM(@RequestedBy)),N'''') IS NULL OR NULLIF(LTRIM(RTRIM(@Reason)),N'''') IS NULL THROW 51004,N''Retry actor and reason required.'',1;
 DECLARE @Attempt int,@Now datetime2(3)=SYSUTCDATETIME();
 BEGIN TRY
  BEGIN TRANSACTION;
  SELECT @Attempt=SoLanThu FROM dbo.ThongBaoOutbox WITH(UPDLOCK,HOLDLOCK)
   WHERE Id=@OutboxId AND TrangThai=''FAILED'' AND (@ResetAttempts=1 OR SoLanThu<=MaxRetry);
  IF @Attempt IS NULL THROW 51005,N''Only eligible FAILED messages can be retried.'',1;
  UPDATE dbo.ThongBaoOutbox SET TrangThai=''PENDING'',SoLanThu=CASE WHEN @ResetAttempts=1 THEN 0 ELSE SoLanThu END,
   ThoiGianGuiTiep=@Now,LockedBy=NULL,LockedUntil=NULL,LastErrorCode=NULL,LastErrorMessage=NULL,UpdatedAt=@Now WHERE Id=@OutboxId;
  INSERT dbo.ThongBaoLichSu(OutboxId,LanThu,TrangThai,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
   VALUES(@OutboxId,CASE WHEN @Attempt<1 THEN 1 ELSE @Attempt END,''FAILED'',''MANUAL_RETRY'',LEFT(CONCAT(@RequestedBy,N'': '',@Reason),2000),@Now,@Now);
  COMMIT;
  SELECT @OutboxId OutboxId,''PENDING'' TrangThai;
 END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Recover
    @BatchSize INT=100
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @BatchSize NOT BETWEEN 1 AND 1000 THROW 51006,N''Invalid batch size.'',1;
    DECLARE @Now DATETIME2(3)=SYSUTCDATETIME();
    DECLARE @Recovered TABLE (Id BIGINT PRIMARY KEY, DotGuiId BIGINT NULL, SoLanThu INT NOT NULL);
    BEGIN TRY
      BEGIN TRANSACTION;
      ;WITH q AS
      (
          SELECT TOP (@BatchSize) *
          FROM dbo.ThongBaoOutbox WITH (UPDLOCK, READPAST, READCOMMITTEDLOCK, ROWLOCK)
          WHERE MaKenh=''EMAIL'' AND TrangThai=''PROCESSING'' AND LockedUntil < @Now
          ORDER BY LockedUntil,Id
      )
      UPDATE q SET TrangThai=''UNKNOWN'', LockedBy=NULL, LockedUntil=NULL,
          LastErrorCode=''LEASE_EXPIRED'',
          LastErrorMessage=N''Worker lease expired; verify provider before retry.'',
          UpdatedAt=@Now
      OUTPUT inserted.Id,inserted.DotGuiId,inserted.SoLanThu
      INTO @Recovered(Id,DotGuiId,SoLanThu);
      INSERT dbo.ThongBaoLichSu
        (OutboxId,LanThu,TrangThai,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
      SELECT Id,SoLanThu,''UNKNOWN'',''LEASE_EXPIRED'',
             N''Lease expired; outcome may be ambiguous.'',@Now,@Now
      FROM @Recovered;
      COMMIT TRANSACTION;
      SELECT Id AS OutboxId,SoLanThu FROM @Recovered ORDER BY Id;
    END TRY
    BEGIN CATCH
      IF @@TRANCOUNT>0 ROLLBACK TRANSACTION;
      THROW;
    END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Cancel
 @OutboxId bigint,@Reason nvarchar(2000)=NULL,@RequestedBy nvarchar(100)=NULL
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF NULLIF(LTRIM(RTRIM(@Reason)),N'''') IS NULL OR NULLIF(LTRIM(RTRIM(@RequestedBy)),N'''') IS NULL THROW 51007,N''Cancel actor and reason required.'',1;
 DECLARE @Attempt int,@Now datetime2(3)=SYSUTCDATETIME();
 BEGIN TRY
  BEGIN TRANSACTION;
  SELECT @Attempt=SoLanThu FROM dbo.ThongBaoOutbox WITH(UPDLOCK,HOLDLOCK) WHERE Id=@OutboxId AND TrangThai IN(''PENDING'',''FAILED'');
  IF @Attempt IS NULL THROW 51007,N''Only PENDING or FAILED can be cancelled.'',1;
  UPDATE dbo.ThongBaoOutbox SET TrangThai=''CANCELLED'',UpdatedAt=@Now,LastErrorCode=''CANCELLED_BY_USER'',
   LastErrorMessage=LEFT(CONCAT(@RequestedBy,N'': '',@Reason),2000),LockedBy=NULL,LockedUntil=NULL WHERE Id=@OutboxId;
  INSERT dbo.ThongBaoLichSu(OutboxId,LanThu,TrangThai,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
   VALUES(@OutboxId,CASE WHEN @Attempt<1 THEN 1 ELSE @Attempt END,''CANCELLED'',''CANCELLED_BY_USER'',LEFT(CONCAT(@RequestedBy,N'': '',@Reason),2000),@Now,@Now);
  COMMIT;
  SELECT @OutboxId OutboxId,''CANCELLED'' TrangThai;
 END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_ThongKe
    @DotGuiId BIGINT=NULL,
    @UpdateCounters BIT=0
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @UpdateCounters=1
    BEGIN
      ;WITH c AS
      (SELECT d.Id,COUNT(o.Id) TotalCount,
        COALESCE(SUM(CASE WHEN o.TrangThai=''SENT'' THEN 1 ELSE 0 END),0) SentCount,
        COALESCE(SUM(CASE WHEN o.TrangThai=''FAILED'' THEN 1 ELSE 0 END),0) FailedCount,
        COALESCE(SUM(CASE WHEN o.TrangThai=''PENDING'' THEN 1 ELSE 0 END),0) PendingCount,
        COALESCE(SUM(CASE WHEN o.TrangThai=''PROCESSING'' THEN 1 ELSE 0 END),0) ProcessingCount,
        COALESCE(SUM(CASE WHEN o.TrangThai=''CANCELLED'' THEN 1 ELSE 0 END),0) CancelledCount
       FROM dbo.ThongBaoDotGui d LEFT JOIN dbo.ThongBaoOutbox o ON o.DotGuiId=d.Id
       WHERE @DotGuiId IS NULL OR d.Id=@DotGuiId GROUP BY d.Id)
      UPDATE d SET TongNguoiNhan=c.TotalCount,TongDaGui=c.SentCount,TongThatBai=c.FailedCount,
       TrangThai=CASE WHEN c.TotalCount=0 THEN d.TrangThai WHEN c.ProcessingCount>0 THEN ''PROCESSING'' WHEN c.PendingCount>0 THEN ''PENDING''
         WHEN c.SentCount=c.TotalCount THEN ''COMPLETED'' WHEN c.CancelledCount=c.TotalCount THEN ''CANCELLED'' WHEN c.FailedCount=c.TotalCount THEN ''FAILED'' ELSE ''PARTIAL'' END,
       CompletedAt=CASE WHEN c.TotalCount=0 THEN d.CompletedAt WHEN c.PendingCount=0 AND c.ProcessingCount=0 THEN COALESCE(d.CompletedAt,SYSUTCDATETIME()) ELSE NULL END
      FROM dbo.ThongBaoDotGui d JOIN c ON c.Id=d.Id;
    END;
    SELECT d.Id AS DotGuiId,d.MaDotGui,d.TrangThai AS TrangThaiDotGui,
        COUNT(o.Id) AS TongNguoiNhan,
        COALESCE(SUM(CASE WHEN o.TrangThai=''PENDING'' THEN 1 ELSE 0 END),0) AS ChoGui,
        COALESCE(SUM(CASE WHEN o.TrangThai=''PROCESSING'' THEN 1 ELSE 0 END),0) AS DangGui,
        COALESCE(SUM(CASE WHEN o.TrangThai=''SENT'' THEN 1 ELSE 0 END),0) AS DaGui,
        COALESCE(SUM(CASE WHEN o.TrangThai=''FAILED'' THEN 1 ELSE 0 END),0) AS ThatBai,
        COALESCE(SUM(CASE WHEN o.TrangThai=''UNKNOWN'' THEN 1 ELSE 0 END),0) AS ChuaXacDinh,
        COALESCE(SUM(CASE WHEN o.TrangThai=''CANCELLED'' THEN 1 ELSE 0 END),0) AS DaHuy
    FROM dbo.ThongBaoDotGui d LEFT JOIN dbo.ThongBaoOutbox o ON o.DotGuiId=d.Id
    WHERE @DotGuiId IS NULL OR d.Id=@DotGuiId
    GROUP BY d.Id,d.MaDotGui,d.TrangThai
    ORDER BY d.Id DESC;
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Enqueue
    @DotGuiId BIGINT=NULL,
    @MauId BIGINT=NULL,
    @MaNhanVien NVARCHAR(100)=NULL,
    @MaKenh VARCHAR(20),
    @DiaChiNguoiNhan NVARCHAR(320),
    @TenNguoiNhan NVARCHAR(200)=NULL,
    @TieuDe NVARCHAR(300)=NULL,
    @NoiDung NVARCHAR(MAX)=NULL,
    @PayloadJson NVARCHAR(MAX)=NULL,
    @LoaiNghiepVu VARCHAR(50),
    @MaThamChieu NVARCHAR(100)=NULL,
    @PhienBanNghiepVu NVARCHAR(50)=NULL,
    @IdempotencyKey VARCHAR(200),
    @MaxRetry INT=3,
    @ThoiGianGuiTiep DATETIME2(3)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NULLIF(LTRIM(RTRIM(@IdempotencyKey)),'''') IS NULL
       OR NULLIF(LTRIM(RTRIM(@DiaChiNguoiNhan)),N'''') IS NULL
       OR NULLIF(LTRIM(RTRIM(@MaKenh)),'''') IS NULL
       OR NULLIF(LTRIM(RTRIM(@LoaiNghiepVu)),'''') IS NULL
       OR @MaxRetry NOT BETWEEN 0 AND 20
       OR (@PayloadJson IS NOT NULL AND ISJSON(@PayloadJson)<>1)
        THROW 51008,N''Invalid enqueue parameters.'',1;
    DECLARE @Id BIGINT;
    /* Hold the unique-key range lock until commit, including when called standalone. */
    BEGIN TRANSACTION;
    SELECT @Id=Id FROM dbo.ThongBaoOutbox WITH (UPDLOCK,HOLDLOCK)
    WHERE IdempotencyKey=@IdempotencyKey;
    IF @Id IS NOT NULL AND EXISTS(SELECT 1 FROM dbo.ThongBaoOutbox WHERE Id=@Id AND
      (ISNULL(MauId,0)<>ISNULL(@MauId,0) OR ISNULL(DotGuiId,0)<>ISNULL(@DotGuiId,0) OR ISNULL(PayloadJson,N'''') COLLATE Latin1_General_100_BIN2<>ISNULL(@PayloadJson,N'''') COLLATE Latin1_General_100_BIN2 OR MaKenh<>@MaKenh OR DiaChiNguoiNhan COLLATE Latin1_General_100_BIN2<>@DiaChiNguoiNhan COLLATE Latin1_General_100_BIN2
       OR ISNULL(TieuDe,N'''') COLLATE Latin1_General_100_BIN2<>ISNULL(@TieuDe,N'''') COLLATE Latin1_General_100_BIN2
       OR ISNULL(NoiDung,N'''') COLLATE Latin1_General_100_BIN2<>ISNULL(@NoiDung,N'''') COLLATE Latin1_General_100_BIN2
       OR ISNULL(MaNhanVien,N'''')<>ISNULL(@MaNhanVien,N'''') OR LoaiNghiepVu<>@LoaiNghiepVu
       OR ISNULL(MaThamChieu,N'''')<>ISNULL(@MaThamChieu,N'''') OR ISNULL(PhienBanNghiepVu,N'''')<>ISNULL(@PhienBanNghiepVu,N'''')))
        THROW 51013,N''Idempotency key refers to another snapshot.'',1;
    IF @Id IS NULL
    BEGIN
        INSERT dbo.ThongBaoOutbox
          (DotGuiId,MauId,MaNhanVien,MaKenh,DiaChiNguoiNhan,TenNguoiNhan,
           TieuDe,NoiDung,PayloadJson,LoaiNghiepVu,MaThamChieu,
           PhienBanNghiepVu,IdempotencyKey,MaxRetry,ThoiGianGuiTiep)
        VALUES
          (@DotGuiId,@MauId,@MaNhanVien,@MaKenh,@DiaChiNguoiNhan,@TenNguoiNhan,
           @TieuDe,@NoiDung,@PayloadJson,@LoaiNghiepVu,@MaThamChieu,
           @PhienBanNghiepVu,@IdempotencyKey,@MaxRetry,
           COALESCE(@ThoiGianGuiTiep,SYSUTCDATETIME()));
        SET @Id=CONVERT(BIGINT,SCOPE_IDENTITY());
    END;
    COMMIT TRANSACTION;
    SELECT @Id AS OutboxId;
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_ResolveUnknown
    @OutboxId BIGINT,
    @Resolution VARCHAR(20), -- SENT / FAILED
    @ResolvedBy NVARCHAR(100),
    @Reason NVARCHAR(2000),
    @ProviderMessageId NVARCHAR(300)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Resolution NOT IN (''SENT'',''FAILED'') OR @Resolution IS NULL
       OR NULLIF(LTRIM(RTRIM(@ResolvedBy)),N'''') IS NULL
       OR NULLIF(LTRIM(RTRIM(@Reason)),N'''') IS NULL
        THROW 51009,N''Invalid resolution.'',1;
    DECLARE @Attempt INT, @Now DATETIME2(3)=SYSUTCDATETIME();
    BEGIN TRY
      BEGIN TRANSACTION;
      SELECT @Attempt=SoLanThu FROM dbo.ThongBaoOutbox WITH (UPDLOCK,HOLDLOCK)
      WHERE Id=@OutboxId AND TrangThai=''UNKNOWN'';
      IF @Attempt IS NULL THROW 51010,N''Outbox is not UNKNOWN.'',1;
      UPDATE dbo.ThongBaoOutbox SET TrangThai=@Resolution,
          SentAt=CASE WHEN @Resolution=''SENT'' THEN @Now ELSE SentAt END,
          ProviderMessageId=CASE WHEN @Resolution=''SENT'' THEN @ProviderMessageId ELSE ProviderMessageId END,
          LastErrorCode=CASE WHEN @Resolution=''FAILED'' THEN ''MANUAL_RESOLUTION'' ELSE NULL END,
          LastErrorMessage=CASE WHEN @Resolution=''FAILED'' THEN @Reason ELSE NULL END,
          UpdatedAt=@Now
      WHERE Id=@OutboxId;
      INSERT dbo.ThongBaoLichSu
        (OutboxId,LanThu,TrangThai,ProviderMessageId,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
      VALUES (@OutboxId,CASE WHEN @Attempt<1 THEN 1 ELSE @Attempt END,
              @Resolution,@ProviderMessageId,''MANUAL_RESOLUTION'',
              CONCAT(N''By '',@ResolvedBy,N'': '',@Reason),@Now,@Now);
      COMMIT TRANSACTION;
      SELECT @OutboxId AS OutboxId,@Resolution AS TrangThai;
    END TRY
    BEGIN CATCH
      IF @@TRANCOUNT>0 ROLLBACK TRANSACTION;
      THROW;
    END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_DanhSach
 @TrangThai varchar(20)=NULL,@MaKenh varchar(20)=NULL,@MaNhanVien nvarchar(100)=NULL,@DotGuiId bigint=NULL,@Page int=1,@PageSize int=50,@MaBoPhan nvarchar(100)=NULL
AS
BEGIN
 SET NOCOUNT ON;
 IF @Page<1 OR @PageSize NOT BETWEEN 1 AND 200 THROW 51011,N''Invalid pagination.'',1;
 SELECT o.Id,o.DotGuiId,o.MauId,o.MaNhanVien,o.MaKenh,o.DiaChiNguoiNhan,o.TenNguoiNhan,o.TieuDe,
 o.LoaiNghiepVu,o.MaThamChieu,o.PhienBanNghiepVu,o.TrangThai,o.SoLanThu,o.MaxRetry,o.ThoiGianGuiTiep,o.CreatedAt,o.SentAt,o.LastErrorCode,o.LastErrorMessage
 FROM dbo.ThongBaoOutbox o LEFT JOIN dbo.ThongBaoDotGui d ON d.Id=o.DotGuiId WHERE (@TrangThai IS NULL OR o.TrangThai=@TrangThai) AND (@MaKenh IS NULL OR o.MaKenh=@MaKenh) AND (@MaNhanVien IS NULL OR o.MaNhanVien=@MaNhanVien) AND (@DotGuiId IS NULL OR o.DotGuiId=@DotGuiId) AND (@MaBoPhan IS NULL OR d.MaBoPhan=@MaBoPhan)
 ORDER BY o.CreatedAt DESC,o.Id DESC OFFSET (CONVERT(bigint,@Page)-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
 SELECT COUNT_BIG(*) FROM dbo.ThongBaoOutbox o LEFT JOIN dbo.ThongBaoDotGui d ON d.Id=o.DotGuiId WHERE (@TrangThai IS NULL OR o.TrangThai=@TrangThai) AND (@MaKenh IS NULL OR o.MaKenh=@MaKenh) AND (@MaNhanVien IS NULL OR o.MaNhanVien=@MaNhanVien) AND (@DotGuiId IS NULL OR o.DotGuiId=@DotGuiId) AND (@MaBoPhan IS NULL OR d.MaBoPhan=@MaBoPhan);
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_LichSu
    @OutboxId BIGINT, @Page int=1,@PageSize int=50
AS
BEGIN
    SET NOCOUNT ON;
    IF @Page<1 OR @PageSize NOT BETWEEN 1 AND 200 THROW 51011,N''Invalid pagination.'',1;
    SELECT Id,OutboxId,LanThu,TrangThai,Provider,ProviderMessageId,
           ErrorCode,ErrorMessage,StartedAt,FinishedAt,DurationMs
    FROM dbo.ThongBaoLichSu
    WHERE OutboxId=@OutboxId
    ORDER BY StartedAt DESC,Id DESC OFFSET (CONVERT(bigint,@Page)-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_CancelSuperseded
 @LoaiNghiepVu varchar(50),@MaThamChieu nvarchar(100),@KeepVersion nvarchar(50)
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF NULLIF(@LoaiNghiepVu,'''') IS NULL OR NULLIF(@MaThamChieu,N'''') IS NULL OR NULLIF(@KeepVersion,N'''') IS NULL THROW 51012,N''Business reference and version required.'',1;
 DECLARE @Rows TABLE(Id bigint,Attempt int);DECLARE @Now datetime2(3)=SYSUTCDATETIME();
 BEGIN TRY
  BEGIN TRANSACTION;
  UPDATE dbo.ThongBaoOutbox WITH(UPDLOCK) SET TrangThai=''CANCELLED'',UpdatedAt=@Now,LastErrorCode=''SUPERSEDED'',LastErrorMessage=N''Newer publication superseded this message.''
  OUTPUT inserted.Id,inserted.SoLanThu INTO @Rows
  WHERE LoaiNghiepVu=@LoaiNghiepVu AND MaThamChieu=@MaThamChieu AND (PhienBanNghiepVu IS NULL OR PhienBanNghiepVu<>@KeepVersion) AND TrangThai=''PENDING'';
  INSERT dbo.ThongBaoLichSu(OutboxId,LanThu,TrangThai,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
  SELECT Id,CASE WHEN Attempt<1 THEN 1 ELSE Attempt END,''CANCELLED'',''SUPERSEDED'',N''Newer publication superseded this message.'',@Now,@Now FROM @Rows;
  COMMIT;
  SELECT COUNT(*) CancelledCount FROM @Rows;
 END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Access
 @OutboxId bigint=NULL,@DotGuiId bigint=NULL,@Global bit=0,@MaBoPhan nvarchar(100)=NULL,@MaNhanVien nvarchar(100)=NULL
AS
BEGIN
 SET NOCOUNT ON;
 SELECT CONVERT(int,CASE WHEN
 (@OutboxId IS NOT NULL AND EXISTS(SELECT 1 FROM dbo.ThongBaoOutbox o LEFT JOIN dbo.ThongBaoDotGui d ON d.Id=o.DotGuiId
  WHERE o.Id=@OutboxId AND (@Global=1 OR (@MaBoPhan IS NOT NULL AND d.MaBoPhan=@MaBoPhan) OR (@MaNhanVien IS NOT NULL AND o.MaNhanVien=@MaNhanVien))))
 OR (@OutboxId IS NULL AND @DotGuiId IS NOT NULL AND EXISTS(SELECT 1 FROM dbo.ThongBaoDotGui WHERE Id=@DotGuiId AND (@Global=1 OR (@MaBoPhan IS NOT NULL AND MaBoPhan=@MaBoPhan))))
 THEN 1 ELSE 0 END);
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_GetConfig AS BEGIN SET NOCOUNT ON; SELECT Id,Provider,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled,RowVersion FROM dbo.ThongBaoCauHinh WHERE MaKenh=''EMAIL''; END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_SaveConfig
 @SenderEmail nvarchar(256),@SenderName nvarchar(200)=NULL,@BatchSize int=20,@MaxRetry int=3,@DelayBetweenMessagesMs int=1000,@IsEnabled bit=0,@ExpectedRowVersion binary(8)=NULL,@Actor nvarchar(100)
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF NULLIF(@Actor,N'''') IS NULL OR NULLIF(@SenderEmail,N'''') IS NULL OR @BatchSize NOT BETWEEN 1 AND 1000 OR @MaxRetry NOT BETWEEN 0 AND 20 OR @DelayBetweenMessagesMs NOT BETWEEN 0 AND 60000 THROW 51020,N''Invalid config.'',1;
 DECLARE @Id bigint,@Version binary(8);
 BEGIN TRY
  BEGIN TRANSACTION;
  SELECT @Id=Id,@Version=RowVersion FROM dbo.ThongBaoCauHinh WITH(UPDLOCK,HOLDLOCK) WHERE MaKenh=''EMAIL'';
  IF (@Id IS NOT NULL AND (@ExpectedRowVersion IS NULL OR @Version<>@ExpectedRowVersion)) OR (@Id IS NULL AND @ExpectedRowVersion IS NOT NULL) THROW 51021,N''Config version conflict.'',1;
  IF @Id IS NULL
  BEGIN
   INSERT dbo.ThongBaoCauHinh(MaKenh,Provider,SenderEmail,SenderName,SmtpHost,SmtpPort,UseStartTls,SecretReference,BatchSize,MaxRetry,DelayBetweenMessagesMs,IsEnabled)
   VALUES(''EMAIL'',''GMAIL_SMTP'',@SenderEmail,@SenderName,''smtp.gmail.com'',587,1,N''Notification__Email__AppPassword'',@BatchSize,@MaxRetry,@DelayBetweenMessagesMs,@IsEnabled);
   SET @Id=SCOPE_IDENTITY();
  END
  ELSE UPDATE dbo.ThongBaoCauHinh SET Provider=''GMAIL_SMTP'',SenderEmail=@SenderEmail,SenderName=@SenderName,SmtpHost=''smtp.gmail.com'',SmtpPort=587,UseStartTls=1,
   SecretReference=N''Notification__Email__AppPassword'',BatchSize=@BatchSize,MaxRetry=@MaxRetry,DelayBetweenMessagesMs=@DelayBetweenMessagesMs,IsEnabled=@IsEnabled,UpdatedAt=SYSUTCDATETIME() WHERE Id=@Id;
  INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,''EMAIL_CONFIG_SAVED'',@Id);
  COMMIT;
  EXEC dbo.SpThongBao_GetConfig;
 END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_Templates @Id bigint=NULL,@Page int=1,@PageSize int=50
AS
BEGIN
 SET NOCOUNT ON;
 IF @Page<1 OR @PageSize NOT BETWEEN 1 AND 200 THROW 51011,N''Invalid pagination.'',1;
 SELECT Id,MaMau,MaKenh,TenMau,TieuDe,CASE WHEN @Id IS NULL THEN N'''' ELSE NoiDung END NoiDung,PhienBan,IsActive FROM dbo.ThongBaoMau
 WHERE MaKenh=''EMAIL'' AND (@Id IS NULL OR Id=@Id)
 ORDER BY Id DESC OFFSET(CONVERT(bigint,@Page)-1)*@PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_SaveTemplate @MaMau varchar(80),@TenMau nvarchar(200),@TieuDe nvarchar(300),@NoiDung nvarchar(max),@Actor nvarchar(100)
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF NULLIF(@MaMau,'''') IS NULL OR NULLIF(@TenMau,N'''') IS NULL OR NULLIF(@TieuDe,N'''') IS NULL OR NULLIF(@NoiDung,N'''') IS NULL OR DATALENGTH(@NoiDung)>200000 OR NULLIF(@Actor,N'''') IS NULL THROW 51022,N''Invalid template.'',1;
 DECLARE @Version int,@Id bigint;
 BEGIN TRY
  BEGIN TRANSACTION;
  SELECT @Version=ISNULL(MAX(PhienBan),0)+1 FROM dbo.ThongBaoMau WITH(UPDLOCK,HOLDLOCK) WHERE MaMau=@MaMau AND MaKenh=''EMAIL'';
  INSERT dbo.ThongBaoMau(MaMau,MaKenh,TenMau,TieuDe,NoiDung,PhienBan)VALUES(@MaMau,''EMAIL'',@TenMau,@TieuDe,@NoiDung,@Version);
  SET @Id=SCOPE_IDENTITY();
  INSERT dbo.ThongBaoQuanTriAudit(Actor,Operation,TargetId)VALUES(@Actor,''EMAIL_TEMPLATE_VERSION_CREATED'',@Id);
  COMMIT;
  EXEC dbo.SpThongBao_Templates @Id=@Id;
 END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH
END;';

EXEC sys.sp_executesql N'';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_GetRendered @OutboxId bigint
AS BEGIN SET NOCOUNT ON; SELECT OutboxId Id,TieuDe,NoiDung FROM dbo.ThongBaoEmailSnapshot WHERE OutboxId=@OutboxId; END;';

EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_FreezeSnapshot @OutboxId bigint,@WorkerId nvarchar(100),@ExpectedAttempt int,@Subject nvarchar(300),@Html nvarchar(max)
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF NULLIF(@Subject,N'''') IS NULL OR NULLIF(@Html,N'''') IS NULL OR DATALENGTH(@Html)>200000 THROW 51023,N''Invalid frozen snapshot.'',1;
 BEGIN TRY
  BEGIN TRANSACTION;
  IF NOT EXISTS(SELECT 1 FROM dbo.ThongBaoOutbox WITH(UPDLOCK,HOLDLOCK) WHERE Id=@OutboxId AND MaKenh=''EMAIL'' AND TrangThai=''PROCESSING'' AND LockedBy=@WorkerId AND SoLanThu=@ExpectedAttempt AND LockedUntil>SYSUTCDATETIME()) THROW 51003,N''Claim no longer owned.'',1;
  IF NOT EXISTS(SELECT 1 FROM dbo.ThongBaoEmailSnapshot WITH(UPDLOCK,HOLDLOCK) WHERE OutboxId=@OutboxId)
  BEGIN
   INSERT dbo.ThongBaoEmailSnapshot(OutboxId,TieuDe,NoiDung)VALUES(@OutboxId,@Subject,@Html);
   INSERT dbo.ThongBaoLichSu(OutboxId,LanThu,TrangThai,ErrorCode,StartedAt,FinishedAt)VALUES(@OutboxId,@ExpectedAttempt,''PROCESSING'',''SNAPSHOT_FROZEN'',SYSUTCDATETIME(),SYSUTCDATETIME());
  END;
  COMMIT;
  EXEC dbo.SpThongBao_GetRendered @OutboxId=@OutboxId;
 END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH
END;';
 COMMIT;
END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
