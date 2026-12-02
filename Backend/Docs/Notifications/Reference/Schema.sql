
USE [HRMS];
GO

SET XACT_ABORT ON;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    /* ==========================================
       1. THONG BAO CAU HINH
       ========================================== */
    IF OBJECT_ID(N'dbo.ThongBaoCauHinh', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.ThongBaoCauHinh
        (
            Id BIGINT IDENTITY(1,1) NOT NULL
                CONSTRAINT PK_ThongBaoCauHinh PRIMARY KEY,

            MaKenh VARCHAR(20) NOT NULL,
            Provider VARCHAR(50) NOT NULL,

            TenHienThi NVARCHAR(200) NULL,
            SenderEmail NVARCHAR(256) NULL,
            SenderName NVARCHAR(200) NULL,

            SmtpHost VARCHAR(255) NULL,
            SmtpPort INT NULL,
            UseStartTls BIT NOT NULL DEFAULT 1,

            SecretReference NVARCHAR(300) NULL,

            BatchSize INT NOT NULL DEFAULT 20,
            MaxRetry INT NOT NULL DEFAULT 3,
            DelayBetweenMessagesMs INT NOT NULL DEFAULT 1000,

            IsEnabled BIT NOT NULL DEFAULT 0,

            CreatedAt DATETIME2(3) NOT NULL
                DEFAULT SYSUTCDATETIME(),
            UpdatedAt DATETIME2(3) NULL,

            RowVersion ROWVERSION NOT NULL,

            CONSTRAINT UQ_ThongBaoCauHinh_MaKenh
                UNIQUE (MaKenh),

            CONSTRAINT CK_ThongBaoCauHinh_Batch
                CHECK (BatchSize BETWEEN 1 AND 1000),

            CONSTRAINT CK_ThongBaoCauHinh_Retry
                CHECK (MaxRetry BETWEEN 0 AND 20),

            CONSTRAINT CK_ThongBaoCauHinh_Delay
                CHECK (DelayBetweenMessagesMs >= 0),

            CONSTRAINT CK_ThongBaoCauHinh_Port
                CHECK (SmtpPort BETWEEN 1 AND 65535
                       OR SmtpPort IS NULL)
        );
    END;

    /* ==========================================
       2. THONG BAO MAU
       ========================================== */
    IF OBJECT_ID(N'dbo.ThongBaoMau', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.ThongBaoMau
        (
            Id BIGINT IDENTITY(1,1) NOT NULL
                CONSTRAINT PK_ThongBaoMau PRIMARY KEY,

            MaMau VARCHAR(80) NOT NULL,
            MaKenh VARCHAR(20) NOT NULL,

            TenMau NVARCHAR(200) NOT NULL,
            TieuDe NVARCHAR(300) NULL,
            NoiDung NVARCHAR(MAX) NOT NULL,

            PhienBan INT NOT NULL DEFAULT 1,
            IsActive BIT NOT NULL DEFAULT 1,

            CreatedAt DATETIME2(3) NOT NULL
                DEFAULT SYSUTCDATETIME(),
            UpdatedAt DATETIME2(3) NULL,

            CONSTRAINT UQ_ThongBaoMau
                UNIQUE (MaMau, MaKenh, PhienBan),

            CONSTRAINT CK_ThongBaoMau_PhienBan
                CHECK (PhienBan >= 1)
        );
    END;

    /* ==========================================
       3. THONG BAO DOT GUI
       ========================================== */
    IF OBJECT_ID(N'dbo.ThongBaoDotGui', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.ThongBaoDotGui
        (
            Id BIGINT IDENTITY(1,1) NOT NULL
                CONSTRAINT PK_ThongBaoDotGui PRIMARY KEY,

            MaDotGui VARCHAR(80) NOT NULL,
            LoaiNghiepVu VARCHAR(50) NOT NULL,

            MaThamChieu NVARCHAR(100) NULL,
            PhienBanNghiepVu NVARCHAR(50) NULL,

            TieuDe NVARCHAR(300) NOT NULL,
            MoTa NVARCHAR(1000) NULL,

            Thang INT NULL,
            Nam INT NULL,
            MaBoPhan NVARCHAR(100) NULL,

            TongNguoiNhan INT NOT NULL DEFAULT 0,
            TongDaGui INT NOT NULL DEFAULT 0,
            TongThatBai INT NOT NULL DEFAULT 0,

            TrangThai VARCHAR(20) NOT NULL
                DEFAULT 'DRAFT',

            NguoiTao NVARCHAR(100) NULL,
            CreatedAt DATETIME2(3) NOT NULL
                DEFAULT SYSUTCDATETIME(),
            PublishedAt DATETIME2(3) NULL,
            CompletedAt DATETIME2(3) NULL,

            CONSTRAINT UQ_ThongBaoDotGui_MaDotGui
                UNIQUE (MaDotGui),

            CONSTRAINT CK_ThongBaoDotGui_TrangThai
                CHECK (TrangThai IN (
                    'DRAFT', 'PENDING', 'PROCESSING',
                    'COMPLETED', 'PARTIAL',
                    'FAILED', 'CANCELLED'
                )),

            CONSTRAINT CK_ThongBaoDotGui_Thang
                CHECK (Thang BETWEEN 1 AND 12
                       OR Thang IS NULL),

            CONSTRAINT CK_ThongBaoDotGui_Nam
                CHECK (Nam BETWEEN 2000 AND 9999
                       OR Nam IS NULL),

            CONSTRAINT CK_ThongBaoDotGui_Count
                CHECK (
                    TongNguoiNhan >= 0
                    AND TongDaGui >= 0
                    AND TongThatBai >= 0
                )
        );
    END;

    /* ==========================================
       4. THONG BAO OUTBOX
       ========================================== */
    IF OBJECT_ID(N'dbo.ThongBaoOutbox', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.ThongBaoOutbox
        (
            Id BIGINT IDENTITY(1,1) NOT NULL
                CONSTRAINT PK_ThongBaoOutbox PRIMARY KEY,

            DotGuiId BIGINT NULL,
            MauId BIGINT NULL,

            MaNhanVien NVARCHAR(100) NULL,
            MaKenh VARCHAR(20) NOT NULL,

            DiaChiNguoiNhan NVARCHAR(320) NOT NULL,
            TenNguoiNhan NVARCHAR(200) NULL,

            TieuDe NVARCHAR(300) NULL,
            NoiDung NVARCHAR(MAX) NULL,
            PayloadJson NVARCHAR(MAX) NULL,

            LoaiNghiepVu VARCHAR(50) NOT NULL,
            MaThamChieu NVARCHAR(100) NULL,
            PhienBanNghiepVu NVARCHAR(50) NULL,

            IdempotencyKey VARCHAR(200) NOT NULL,

            TrangThai VARCHAR(20) NOT NULL
                DEFAULT 'PENDING',

            SoLanThu INT NOT NULL DEFAULT 0,
            MaxRetry INT NOT NULL DEFAULT 3,

            ThoiGianGuiTiep DATETIME2(3) NOT NULL
                DEFAULT SYSUTCDATETIME(),

            LockedBy NVARCHAR(100) NULL,
            LockedUntil DATETIME2(3) NULL,

            ProviderMessageId NVARCHAR(300) NULL,
            LastErrorCode VARCHAR(100) NULL,
            LastErrorMessage NVARCHAR(2000) NULL,

            CreatedAt DATETIME2(3) NOT NULL
                DEFAULT SYSUTCDATETIME(),
            UpdatedAt DATETIME2(3) NULL,
            SentAt DATETIME2(3) NULL,

            RowVersion ROWVERSION NOT NULL,

            CONSTRAINT FK_ThongBaoOutbox_DotGui
                FOREIGN KEY (DotGuiId)
                REFERENCES dbo.ThongBaoDotGui(Id),

            CONSTRAINT FK_ThongBaoOutbox_Mau
                FOREIGN KEY (MauId)
                REFERENCES dbo.ThongBaoMau(Id),

            CONSTRAINT UQ_ThongBaoOutbox_Idempotency
                UNIQUE (IdempotencyKey),

            CONSTRAINT CK_ThongBaoOutbox_TrangThai
                CHECK (TrangThai IN (
                    'PENDING', 'PROCESSING', 'SENT',
                    'FAILED', 'CANCELLED', 'UNKNOWN'
                )),

            CONSTRAINT CK_ThongBaoOutbox_SoLanThu
                CHECK (SoLanThu >= 0),

            CONSTRAINT CK_ThongBaoOutbox_MaxRetry
                CHECK (MaxRetry >= 0),

            CONSTRAINT CK_ThongBaoOutbox_PayloadJson
                CHECK (
                    PayloadJson IS NULL
                    OR ISJSON(PayloadJson) = 1
                )
        );
    END;

    /* ==========================================
       5. THONG BAO LICH SU
       ========================================== */
    IF OBJECT_ID(N'dbo.ThongBaoLichSu', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.ThongBaoLichSu
        (
            Id BIGINT IDENTITY(1,1) NOT NULL
                CONSTRAINT PK_ThongBaoLichSu PRIMARY KEY,

            OutboxId BIGINT NOT NULL,
            LanThu INT NOT NULL,

            TrangThai VARCHAR(20) NOT NULL,
            Provider VARCHAR(50) NULL,
            ProviderMessageId NVARCHAR(300) NULL,

            ErrorCode VARCHAR(100) NULL,
            ErrorMessage NVARCHAR(2000) NULL,

            StartedAt DATETIME2(3) NOT NULL
                DEFAULT SYSUTCDATETIME(),
            FinishedAt DATETIME2(3) NULL,

            DurationMs INT NULL,

            CONSTRAINT FK_ThongBaoLichSu_Outbox
                FOREIGN KEY (OutboxId)
                REFERENCES dbo.ThongBaoOutbox(Id),

            CONSTRAINT CK_ThongBaoLichSu_LanThu
                CHECK (LanThu >= 1),

            CONSTRAINT CK_ThongBaoLichSu_TrangThai
                CHECK (TrangThai IN (
                    'PROCESSING', 'SENT', 'FAILED',
                    'UNKNOWN', 'CANCELLED'
                ))
        );
    END;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;
END CATCH;
GO
