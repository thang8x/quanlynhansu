USE [HRMS];
GO
SET ANSI_NULLS ON;
GO
SET QUOTED_IDENTIFIER ON;
GO

/* Requires the five Notification tables defined in Notification Module V1.
   All timestamps UTC. Run in development first. */

/* 1. Atomic batch claim; returns only claimed rows. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_ClaimBatch
    @BatchSize INT = 20,
    @WorkerId NVARCHAR(100),
    @LockSeconds INT = 120
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @BatchSize NOT BETWEEN 1 AND 1000 OR @LockSeconds NOT BETWEEN 10 AND 3600
       OR NULLIF(LTRIM(RTRIM(@WorkerId)),N'') IS NULL
        THROW 51001, N'Invalid claim parameters.', 1;
    DECLARE @Now DATETIME2(3) = SYSUTCDATETIME();
    ;WITH q AS
    (
        SELECT TOP (@BatchSize) *
        FROM dbo.ThongBaoOutbox WITH (UPDLOCK, READPAST, READCOMMITTEDLOCK, ROWLOCK)
        WHERE TrangThai = 'PENDING' AND ThoiGianGuiTiep <= @Now
          AND SoLanThu <= MaxRetry
        ORDER BY ThoiGianGuiTiep, Id
    )
    UPDATE q SET TrangThai='PROCESSING', LockedBy=@WorkerId,
        LockedUntil=DATEADD(SECOND,@LockSeconds,@Now),
        SoLanThu=SoLanThu+1, UpdatedAt=@Now
    OUTPUT inserted.Id, inserted.DotGuiId, inserted.MauId,
           inserted.MaNhanVien, inserted.MaKenh, inserted.DiaChiNguoiNhan,
           inserted.TenNguoiNhan, inserted.TieuDe, inserted.NoiDung,
           inserted.PayloadJson, inserted.SoLanThu, inserted.MaxRetry,
           inserted.LockedBy, inserted.LockedUntil;
END;
GO

/* 2. Complete attempt, with lease fencing and audit in one transaction.
   SENT means SMTP accepted the message, not that recipient read it.
   @Result: SENT / FAILED (permanent) / RETRY (transient) / UNKNOWN (ambiguous).
   @ExpectedAttempt fences stale workers after recovery and reclaim. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_Complete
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
    IF @Result NOT IN ('SENT','FAILED','RETRY','UNKNOWN') OR @Result IS NULL
       OR @ExpectedAttempt < 1 OR @RetryDelaySeconds NOT BETWEEN 0 AND 86400
       OR (@DurationMs IS NOT NULL AND @DurationMs < 0)
        THROW 51002, N'Invalid completion parameters.', 1;
    DECLARE @Now DATETIME2(3)=SYSUTCDATETIME(), @Attempt INT, @MaxRetry INT,
            @Status VARCHAR(20), @DotGuiId BIGINT;
    BEGIN TRY
        BEGIN TRANSACTION;
        SELECT @Attempt=SoLanThu, @MaxRetry=MaxRetry, @DotGuiId=DotGuiId
        FROM dbo.ThongBaoOutbox WITH (UPDLOCK, HOLDLOCK)
        WHERE Id=@OutboxId AND TrangThai='PROCESSING'
          AND LockedBy=@WorkerId AND SoLanThu=@ExpectedAttempt;
        IF @Attempt IS NULL
            THROW 51003, N'Claim no longer owned or attempt mismatched.', 1;
        SET @Status=CASE WHEN @Result='RETRY' AND @Attempt<=@MaxRetry THEN 'PENDING'
                         WHEN @Result='RETRY' THEN 'FAILED' ELSE @Result END;
        UPDATE dbo.ThongBaoOutbox
        SET TrangThai=@Status,
            ThoiGianGuiTiep=CASE WHEN @Status='PENDING' THEN DATEADD(SECOND,@RetryDelaySeconds,@Now)
                                  ELSE ThoiGianGuiTiep END,
            LockedBy=NULL, LockedUntil=NULL, UpdatedAt=@Now,
            SentAt=CASE WHEN @Status='SENT' THEN @Now ELSE SentAt END,
            ProviderMessageId=CASE WHEN @Status='SENT' THEN @ProviderMessageId ELSE ProviderMessageId END,
            LastErrorCode=CASE WHEN @Status='SENT' THEN NULL ELSE @ErrorCode END,
            LastErrorMessage=CASE WHEN @Status='SENT' THEN NULL ELSE @ErrorMessage END
        WHERE Id=@OutboxId;
        INSERT dbo.ThongBaoLichSu
          (OutboxId,LanThu,TrangThai,Provider,ProviderMessageId,ErrorCode,ErrorMessage,StartedAt,FinishedAt,DurationMs)
        VALUES
          (@OutboxId,@Attempt,CASE WHEN @Result='RETRY' THEN 'FAILED' ELSE @Status END,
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
END;
GO

/* 3. Manual retry of a terminal FAILED item. Do not auto-retry UNKNOWN. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_Retry
    @OutboxId BIGINT,
    @RequestedBy NVARCHAR(100),
    @ResetAttempts BIT = 1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NULLIF(LTRIM(RTRIM(@RequestedBy)),N'') IS NULL
        THROW 51004, N'RequestedBy required.',1;
    UPDATE dbo.ThongBaoOutbox WITH (UPDLOCK)
    SET TrangThai='PENDING', SoLanThu=CASE WHEN @ResetAttempts=1 THEN 0 ELSE SoLanThu END,
        ThoiGianGuiTiep=SYSUTCDATETIME(), LockedBy=NULL, LockedUntil=NULL,
        LastErrorCode=NULL, LastErrorMessage=NULL, UpdatedAt=SYSUTCDATETIME()
    WHERE Id=@OutboxId AND TrangThai='FAILED'
      AND (@ResetAttempts=1 OR SoLanThu<=MaxRetry);
    IF @@ROWCOUNT<>1 THROW 51005,N'Only eligible FAILED messages can be retried.',1;
    SELECT @OutboxId AS OutboxId, 'PENDING' AS TrangThai;
END;
GO

/* 4. Recover expired leases conservatively as UNKNOWN: no automatic resend. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_Recover
    @BatchSize INT=100
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @BatchSize NOT BETWEEN 1 AND 1000 THROW 51006,N'Invalid batch size.',1;
    DECLARE @Now DATETIME2(3)=SYSUTCDATETIME();
    DECLARE @Recovered TABLE (Id BIGINT PRIMARY KEY, DotGuiId BIGINT NULL, SoLanThu INT NOT NULL);
    BEGIN TRY
      BEGIN TRANSACTION;
      ;WITH q AS
      (
          SELECT TOP (@BatchSize) *
          FROM dbo.ThongBaoOutbox WITH (UPDLOCK, READPAST, READCOMMITTEDLOCK, ROWLOCK)
          WHERE TrangThai='PROCESSING' AND LockedUntil < @Now
          ORDER BY LockedUntil,Id
      )
      UPDATE q SET TrangThai='UNKNOWN', LockedBy=NULL, LockedUntil=NULL,
          LastErrorCode='LEASE_EXPIRED',
          LastErrorMessage=N'Worker lease expired; verify provider before retry.',
          UpdatedAt=@Now
      OUTPUT inserted.Id,inserted.DotGuiId,inserted.SoLanThu
      INTO @Recovered(Id,DotGuiId,SoLanThu);
      INSERT dbo.ThongBaoLichSu
        (OutboxId,LanThu,TrangThai,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
      SELECT Id,SoLanThu,'UNKNOWN','LEASE_EXPIRED',
             N'Lease expired; outcome may be ambiguous.',@Now,@Now
      FROM @Recovered;
      COMMIT TRANSACTION;
      SELECT Id AS OutboxId,SoLanThu FROM @Recovered ORDER BY Id;
    END TRY
    BEGIN CATCH
      IF @@TRANCOUNT>0 ROLLBACK TRANSACTION;
      THROW;
    END CATCH
END;
GO

/* 5. Cancel only unsent messages. A currently PROCESSING message cannot be safely cancelled. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_Cancel
    @OutboxId BIGINT,
    @Reason NVARCHAR(2000)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    UPDATE dbo.ThongBaoOutbox WITH (UPDLOCK)
    SET TrangThai='CANCELLED', UpdatedAt=SYSUTCDATETIME(),
        LastErrorCode='CANCELLED_BY_USER',LastErrorMessage=@Reason,
        LockedBy=NULL,LockedUntil=NULL
    WHERE Id=@OutboxId AND TrangThai IN ('PENDING','FAILED');
    IF @@ROWCOUNT<>1 THROW 51007,N'Only PENDING or FAILED can be cancelled.',1;
    SELECT @OutboxId AS OutboxId,'CANCELLED' AS TrangThai;
END;
GO

/* 6. Reconcile batch statistics from source-of-truth Outbox. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_ThongKe
    @DotGuiId BIGINT=NULL,
    @UpdateCounters BIT=0
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @UpdateCounters=1
    BEGIN
        ;WITH Counts AS
        (
            SELECT d.Id,
                COUNT(o.Id) AS TotalCount,
                COALESCE(SUM(CASE WHEN o.TrangThai='SENT' THEN 1 ELSE 0 END),0) AS SentCount,
                COALESCE(SUM(CASE WHEN o.TrangThai='FAILED' THEN 1 ELSE 0 END),0) AS FailedCount
            FROM dbo.ThongBaoDotGui d
            LEFT JOIN dbo.ThongBaoOutbox o ON o.DotGuiId=d.Id
            WHERE @DotGuiId IS NULL OR d.Id=@DotGuiId
            GROUP BY d.Id
        )
        UPDATE d SET TongNguoiNhan=c.TotalCount,TongDaGui=c.SentCount,TongThatBai=c.FailedCount
        FROM dbo.ThongBaoDotGui d JOIN Counts c ON c.Id=d.Id;
    END;
    SELECT d.Id AS DotGuiId,d.MaDotGui,d.TrangThai AS TrangThaiDotGui,
        COUNT(o.Id) AS TongNguoiNhan,
        COALESCE(SUM(CASE WHEN o.TrangThai='PENDING' THEN 1 ELSE 0 END),0) AS ChoGui,
        COALESCE(SUM(CASE WHEN o.TrangThai='PROCESSING' THEN 1 ELSE 0 END),0) AS DangGui,
        COALESCE(SUM(CASE WHEN o.TrangThai='SENT' THEN 1 ELSE 0 END),0) AS DaGui,
        COALESCE(SUM(CASE WHEN o.TrangThai='FAILED' THEN 1 ELSE 0 END),0) AS ThatBai,
        COALESCE(SUM(CASE WHEN o.TrangThai='UNKNOWN' THEN 1 ELSE 0 END),0) AS ChuaXacDinh,
        COALESCE(SUM(CASE WHEN o.TrangThai='CANCELLED' THEN 1 ELSE 0 END),0) AS DaHuy
    FROM dbo.ThongBaoDotGui d LEFT JOIN dbo.ThongBaoOutbox o ON o.DotGuiId=d.Id
    WHERE @DotGuiId IS NULL OR d.Id=@DotGuiId
    GROUP BY d.Id,d.MaDotGui,d.TrangThai
    ORDER BY d.Id DESC;
END;
GO

/* 7. Enqueue an already-approved notification; must be called in same transaction
   as business publication for atomicity. The caller owns that transaction.
   Idempotent duplicate returns existing Id. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_Enqueue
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
    IF NULLIF(LTRIM(RTRIM(@IdempotencyKey)),'') IS NULL
       OR NULLIF(LTRIM(RTRIM(@DiaChiNguoiNhan)),N'') IS NULL
       OR NULLIF(LTRIM(RTRIM(@MaKenh)),'') IS NULL
       OR NULLIF(LTRIM(RTRIM(@LoaiNghiepVu)),'') IS NULL
       OR @MaxRetry NOT BETWEEN 0 AND 20
       OR (@PayloadJson IS NOT NULL AND ISJSON(@PayloadJson)<>1)
        THROW 51008,N'Invalid enqueue parameters.',1;
    DECLARE @Id BIGINT;
    /* Hold the unique-key range lock until commit, including when called standalone. */
    BEGIN TRANSACTION;
    SELECT @Id=Id FROM dbo.ThongBaoOutbox WITH (UPDLOCK,HOLDLOCK)
    WHERE IdempotencyKey=@IdempotencyKey;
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
END;
GO

/* 8. Reconcile a UNKNOWN message after external verification.
   Do not mark SENT unless delivery acceptance has been independently confirmed. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_ResolveUnknown
    @OutboxId BIGINT,
    @Resolution VARCHAR(20), -- SENT / FAILED
    @ResolvedBy NVARCHAR(100),
    @Reason NVARCHAR(2000),
    @ProviderMessageId NVARCHAR(300)=NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF @Resolution NOT IN ('SENT','FAILED') OR @Resolution IS NULL
       OR NULLIF(LTRIM(RTRIM(@ResolvedBy)),N'') IS NULL
       OR NULLIF(LTRIM(RTRIM(@Reason)),N'') IS NULL
        THROW 51009,N'Invalid resolution.',1;
    DECLARE @Attempt INT, @Now DATETIME2(3)=SYSUTCDATETIME();
    BEGIN TRY
      BEGIN TRANSACTION;
      SELECT @Attempt=SoLanThu FROM dbo.ThongBaoOutbox WITH (UPDLOCK,HOLDLOCK)
      WHERE Id=@OutboxId AND TrangThai='UNKNOWN';
      IF @Attempt IS NULL THROW 51010,N'Outbox is not UNKNOWN.',1;
      UPDATE dbo.ThongBaoOutbox SET TrangThai=@Resolution,
          SentAt=CASE WHEN @Resolution='SENT' THEN @Now ELSE SentAt END,
          ProviderMessageId=CASE WHEN @Resolution='SENT' THEN @ProviderMessageId ELSE ProviderMessageId END,
          LastErrorCode=CASE WHEN @Resolution='FAILED' THEN 'MANUAL_RESOLUTION' ELSE NULL END,
          LastErrorMessage=CASE WHEN @Resolution='FAILED' THEN @Reason ELSE NULL END,
          UpdatedAt=@Now
      WHERE Id=@OutboxId;
      INSERT dbo.ThongBaoLichSu
        (OutboxId,LanThu,TrangThai,ProviderMessageId,ErrorCode,ErrorMessage,StartedAt,FinishedAt)
      VALUES (@OutboxId,CASE WHEN @Attempt<1 THEN 1 ELSE @Attempt END,
              @Resolution,@ProviderMessageId,'MANUAL_RESOLUTION',
              CONCAT(N'By ',@ResolvedBy,N': ',@Reason),@Now,@Now);
      COMMIT TRANSACTION;
      SELECT @OutboxId AS OutboxId,@Resolution AS TrangThai;
    END TRY
    BEGIN CATCH
      IF @@TRANCOUNT>0 ROLLBACK TRANSACTION;
      THROW;
    END CATCH
END;
GO

/* 9. List queue with paging. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_DanhSach
    @TrangThai VARCHAR(20)=NULL,
    @MaKenh VARCHAR(20)=NULL,
    @MaNhanVien NVARCHAR(100)=NULL,
    @DotGuiId BIGINT=NULL,
    @Page INT=1,
    @PageSize INT=50
AS
BEGIN
    SET NOCOUNT ON;
    IF @Page<1 OR @PageSize NOT BETWEEN 1 AND 200 THROW 51011,N'Invalid pagination.',1;
    SELECT Id,DotGuiId,MauId,MaNhanVien,MaKenh,DiaChiNguoiNhan,
           TenNguoiNhan,TieuDe,LoaiNghiepVu,MaThamChieu,PhienBanNghiepVu,
           TrangThai,SoLanThu,MaxRetry,ThoiGianGuiTiep,CreatedAt,SentAt,
           LastErrorCode,LastErrorMessage,
           COUNT_BIG(*) OVER() AS TotalRows
    FROM dbo.ThongBaoOutbox
    WHERE (@TrangThai IS NULL OR TrangThai=@TrangThai)
      AND (@MaKenh IS NULL OR MaKenh=@MaKenh)
      AND (@MaNhanVien IS NULL OR MaNhanVien=@MaNhanVien)
      AND (@DotGuiId IS NULL OR DotGuiId=@DotGuiId)
    ORDER BY CreatedAt DESC,Id DESC
    OFFSET (CONVERT(BIGINT,@Page)-1)*@PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END;
GO

/* 10. Attempt history. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_LichSu
    @OutboxId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT Id,OutboxId,LanThu,TrangThai,Provider,ProviderMessageId,
           ErrorCode,ErrorMessage,StartedAt,FinishedAt,DurationMs
    FROM dbo.ThongBaoLichSu
    WHERE OutboxId=@OutboxId
    ORDER BY StartedAt DESC,Id DESC;
END;
GO

/* 11. Cancel unsent messages of a superseded business version. */
CREATE OR ALTER PROCEDURE dbo.SpThongBao_CancelSuperseded
    @LoaiNghiepVu VARCHAR(50),
    @MaThamChieu NVARCHAR(100),
    @KeepVersion NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    IF NULLIF(@LoaiNghiepVu,'') IS NULL OR NULLIF(@MaThamChieu,N'') IS NULL
       OR NULLIF(@KeepVersion,N'') IS NULL
        THROW 51012,N'Business reference and version required.',1;
    UPDATE dbo.ThongBaoOutbox WITH (UPDLOCK)
    SET TrangThai='CANCELLED',UpdatedAt=SYSUTCDATETIME(),
        LastErrorCode='SUPERSEDED',
        LastErrorMessage=N'Cancelled because a newer publication exists.'
    WHERE LoaiNghiepVu=@LoaiNghiepVu
      AND MaThamChieu=@MaThamChieu
      AND (PhienBanNghiepVu IS NULL OR PhienBanNghiepVu<>@KeepVersion)
      AND TrangThai='PENDING';
    SELECT @@ROWCOUNT AS CancelledCount;
END;
GO

PRINT 'Notification procedures created successfully.';
GO
