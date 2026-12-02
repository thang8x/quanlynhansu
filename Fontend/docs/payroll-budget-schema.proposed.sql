-- Proposed SQL Server schema for next-period payroll budgets.
-- Requires dbo.BoPhan(MaBoPhan) and dbo.NhanVien(MaNhanVien). No payroll or attendance period is required.
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET ARITHABORT ON;
SET NUMERIC_ROUNDABORT OFF;

BEGIN TRY
    BEGIN TRANSACTION;

    CREATE TABLE dbo.NhanVienHeSoServiceCharge
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_NhanVienHeSoServiceCharge PRIMARY KEY,
        MaNhanVien char(6) NOT NULL,
        TuThang date NOT NULL,
        HeSo decimal(12,6) NOT NULL,
        GhiChu nvarchar(500) NULL,
        CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_NhanVienHeSoSC_CreatedAt DEFAULT (SYSUTCDATETIME()),
        CreatedBy nvarchar(100) NOT NULL,
        CONSTRAINT FK_NhanVienHeSoSC_NhanVien FOREIGN KEY (MaNhanVien) REFERENCES dbo.NhanVien(MaNhanVien),
        CONSTRAINT UQ_NhanVienHeSoSC_HieuLuc UNIQUE (MaNhanVien, TuThang),
        CONSTRAINT UQ_NhanVienHeSoSC_Id_NhanVien UNIQUE (Id, MaNhanVien),
        CONSTRAINT CK_NhanVienHeSoSC_TuThang CHECK (TuThang >= '19000101' AND DAY(TuThang) = 1),
        CONSTRAINT CK_NhanVienHeSoSC_HeSo CHECK (HeSo >= 0)
    );

    CREATE TABLE dbo.DuToanLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_DuToanLuong PRIMARY KEY,
        Nam smallint NOT NULL,
        Thang tinyint NOT NULL,
        PhienBan int NOT NULL,
        TienTe char(3) NOT NULL CONSTRAINT DF_DuToanLuong_TienTe DEFAULT ('VND'),
        TrangThai varchar(12) NOT NULL CONSTRAINT DF_DuToanLuong_TrangThai DEFAULT ('DRAFT'),
        DangXuLy bit NOT NULL CONSTRAINT DF_DuToanLuong_DangXuLy DEFAULT (1),
        GhiChu nvarchar(1000) NULL,
        CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_DuToanLuong_CreatedAt DEFAULT (SYSUTCDATETIME()),
        CreatedBy nvarchar(100) NOT NULL,
        Version rowversion NOT NULL,
        CONSTRAINT UQ_DuToanLuong_PhienBan UNIQUE (Nam, Thang, PhienBan),
        CONSTRAINT CK_DuToanLuong_Ky CHECK (Nam BETWEEN 1900 AND 9999 AND Thang BETWEEN 1 AND 12 AND PhienBan > 0),
        CONSTRAINT CK_DuToanLuong_TrangThai CHECK (
            (DangXuLy = 1 AND TrangThai IN ('DRAFT', 'SUBMITTED'))
            OR (DangXuLy = 0 AND TrangThai IN ('RETURNED', 'APPROVED', 'SUPERSEDED'))
        )
    );

    CREATE UNIQUE INDEX UX_DuToanLuong_DangXuLy
        ON dbo.DuToanLuong(Nam, Thang) WHERE DangXuLy = 1;
    CREATE UNIQUE INDEX UX_DuToanLuong_DaDuyet
        ON dbo.DuToanLuong(Nam, Thang) WHERE TrangThai = 'APPROVED';

    CREATE TABLE dbo.DuToanLuongBoPhan
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_DuToanLuongBoPhan PRIMARY KEY,
        DuToanLuongId bigint NOT NULL,
        MaBoPhan char(2) NULL, -- NULL is the shared fund, with no projected headcount.
        SoNhanSuDuKien int NOT NULL,
        GhiChu nvarchar(500) NULL,
        CONSTRAINT FK_DuToanLuongBoPhan_DuToan FOREIGN KEY (DuToanLuongId) REFERENCES dbo.DuToanLuong(Id),
        CONSTRAINT FK_DuToanLuongBoPhan_BoPhan FOREIGN KEY (MaBoPhan) REFERENCES dbo.BoPhan(MaBoPhan),
        CONSTRAINT UQ_DuToanLuongBoPhan_PhamVi UNIQUE (DuToanLuongId, MaBoPhan),
        CONSTRAINT CK_DuToanLuongBoPhan_NhanSu CHECK (
            SoNhanSuDuKien >= 0 AND (MaBoPhan IS NOT NULL OR SoNhanSuDuKien = 0)
        )
    );

    CREATE TABLE dbo.DuToanLuongKhoan
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_DuToanLuongKhoan PRIMARY KEY,
        DuToanLuongBoPhanId bigint NOT NULL,
        MaKhoan varchar(40) NOT NULL,
        TenKhoan nvarchar(150) NOT NULL,
        Nhom char(1) NOT NULL, -- E: projected gross, C: employer cost beyond gross, R: reserve.
        SoTien decimal(19,4) NOT NULL,
        CanCu nvarchar(500) NULL,
        CONSTRAINT FK_DuToanLuongKhoan_BoPhan FOREIGN KEY (DuToanLuongBoPhanId)
            REFERENCES dbo.DuToanLuongBoPhan(Id),
        CONSTRAINT UQ_DuToanLuongKhoan_Khoan UNIQUE (DuToanLuongBoPhanId, MaKhoan),
        CONSTRAINT UQ_DuToanLuongKhoan_Id_MaKhoan UNIQUE (Id, MaKhoan),
        CONSTRAINT CK_DuToanLuongKhoan_Nhom CHECK (Nhom IN ('E', 'C', 'R')),
        CONSTRAINT CK_DuToanLuongKhoan_ServiceCharge CHECK (MaKhoan <> 'SERVICE_CHARGE' OR Nhom = 'E'),
        CONSTRAINT CK_DuToanLuongKhoan_SoTien CHECK (SoTien >= 0)
    );

    CREATE TABLE dbo.DuToanServiceChargeNhanVien
    (
        DuToanLuongKhoanId bigint NOT NULL,
        MaKhoan varchar(40) NOT NULL CONSTRAINT DF_DuToanSCNhanVien_MaKhoan DEFAULT ('SERVICE_CHARGE'),
        MaNhanVien char(6) NOT NULL,
        HeSoId bigint NOT NULL,
        SoTienDuKien decimal(19,4) NOT NULL,
        GhiChu nvarchar(500) NULL,
        CONSTRAINT PK_DuToanSCNhanVien PRIMARY KEY (DuToanLuongKhoanId, MaNhanVien),
        CONSTRAINT FK_DuToanSCNhanVien_Khoan FOREIGN KEY (DuToanLuongKhoanId, MaKhoan)
            REFERENCES dbo.DuToanLuongKhoan(Id, MaKhoan),
        CONSTRAINT FK_DuToanSCNhanVien_HeSo FOREIGN KEY (HeSoId, MaNhanVien)
            REFERENCES dbo.NhanVienHeSoServiceCharge(Id, MaNhanVien),
        CONSTRAINT CK_DuToanSCNhanVien_MaKhoan CHECK (MaKhoan = 'SERVICE_CHARGE'),
        CONSTRAINT CK_DuToanSCNhanVien_SoTien CHECK (SoTienDuKien >= 0)
    );

    CREATE INDEX IX_DuToanSCNhanVien_HeSo ON dbo.DuToanServiceChargeNhanVien(HeSoId, MaNhanVien);

    CREATE TABLE dbo.NhatKyDuToanLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_NhatKyDuToanLuong PRIMARY KEY,
        DuToanLuongId bigint NOT NULL,
        HanhDong varchar(12) NOT NULL,
        NguoiThucHien nvarchar(100) NOT NULL,
        NoiDung nvarchar(500) NULL,
        XayRaLuc datetime2(3) NOT NULL CONSTRAINT DF_NhatKyDuToanLuong_XayRaLuc DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT FK_NhatKyDuToanLuong_DuToan FOREIGN KEY (DuToanLuongId) REFERENCES dbo.DuToanLuong(Id),
        CONSTRAINT CK_NhatKyDuToanLuong_HanhDong CHECK (HanhDong IN ('CREATE', 'SUBMIT', 'RETURN', 'APPROVE', 'SUPERSEDE')),
        CONSTRAINT CK_NhatKyDuToanLuong_LyDo CHECK (
            HanhDong <> 'RETURN' OR (NoiDung IS NOT NULL AND LEN(LTRIM(RTRIM(NoiDung))) > 0)
        )
    );

    CREATE INDEX IX_NhatKyDuToanLuong_DuToan ON dbo.NhatKyDuToanLuong(DuToanLuongId, Id);

    EXEC sys.sp_executesql N'
        CREATE VIEW dbo.VwTongHopDuToanLuong AS
        WITH BoPhan AS (
            SELECT DuToanLuongId, SUM(CONVERT(bigint, SoNhanSuDuKien)) AS NhanSuDuKien
            FROM dbo.DuToanLuongBoPhan
            GROUP BY DuToanLuongId
        ),
        Khoan AS (
            SELECT b.DuToanLuongId,
                   SUM(CASE k.Nhom WHEN ''E'' THEN k.SoTien ELSE 0 END) AS GrossDuKien,
                   SUM(CASE WHEN k.MaKhoan = ''SERVICE_CHARGE'' THEN k.SoTien ELSE 0 END) AS ServiceChargeDuKien,
                   SUM(CASE k.Nhom WHEN ''C'' THEN k.SoTien ELSE 0 END) AS ChiThemDuKien,
                   SUM(CASE k.Nhom WHEN ''R'' THEN k.SoTien ELSE 0 END) AS DuPhong
            FROM dbo.DuToanLuongBoPhan AS b
            INNER JOIN dbo.DuToanLuongKhoan AS k ON k.DuToanLuongBoPhanId = b.Id
            GROUP BY b.DuToanLuongId
        )
        SELECT d.Id AS DuToanLuongId, d.Nam, d.Thang, d.PhienBan, d.TrangThai, d.TienTe,
               COALESCE(b.NhanSuDuKien, 0) AS NhanSuDuKien,
               t.GrossDuKien, t.ServiceChargeDuKien, t.ChiThemDuKien, t.DuPhong,
               t.GrossDuKien + t.ChiThemDuKien AS ChiPhiLuongDuKien,
               t.GrossDuKien + t.ChiThemDuKien + t.DuPhong AS QuyLuongTrinhDuyet
        FROM dbo.DuToanLuong AS d
        LEFT JOIN BoPhan AS b ON b.DuToanLuongId = d.Id
        LEFT JOIN Khoan AS k ON k.DuToanLuongId = d.Id
        CROSS APPLY (VALUES (
            CONVERT(decimal(28,4), COALESCE(k.GrossDuKien, 0)),
            CONVERT(decimal(28,4), COALESCE(k.ServiceChargeDuKien, 0)),
            CONVERT(decimal(28,4), COALESCE(k.ChiThemDuKien, 0)),
            CONVERT(decimal(28,4), COALESCE(k.DuPhong, 0))
        )) AS t(GrossDuKien, ServiceChargeDuKien, ChiThemDuKien, DuPhong);
    ';

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
