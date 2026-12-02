-- Run manually against the target database before enabling this module.
-- Existing duplicates or invalid references intentionally fail this migration.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID('dbo.HopDongLaoDong', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.HopDongLaoDong
    (
        Id char(15) NOT NULL, MaNhanVien char(6) NOT NULL,
        SoHopDongLaoDong nvarchar(30) NOT NULL, MaLoaiHopDong char(5) NOT NULL,
        MaBoPhan char(2) NULL, MaChucVu char(4) NULL, NgayKyHopDong date NOT NULL,
        NgayBatDau date NOT NULL, NgayKetThuc date NULL,
        LuongCoBan numeric(18,2) NOT NULL, MucDongBHXH numeric(18,2) NULL,
        LuongPhuCap numeric(18,2) NULL, TongThuNhap numeric(18,2) NOT NULL,
        LuongThuViec numeric(18,2) NOT NULL, NgayDuyetHopDong datetime NULL,
        NguoiKyDuyet char(6) NULL, TrangThaiHopDong nvarchar(20) NOT NULL,
        GhiChu nvarchar(500) NULL, CreatedAt datetime2(7) NOT NULL,
        CreatedBy nvarchar(50) NULL, UpdatedAt datetime2(7) NULL, UpdatedBy nvarchar(50) NULL
    );
END;
IF COL_LENGTH('dbo.HopDongLaoDong', 'TrangThaiHopDong') IS NOT NULL
BEGIN
    ALTER TABLE dbo.HopDongLaoDong
    ALTER COLUMN TrangThaiHopDong nvarchar(20) NOT NULL;

    UPDATE dbo.HopDongLaoDong
    SET TrangThaiHopDong = CASE RTRIM(TrangThaiHopDong)
        WHEN '1' THEN 'DRAFT'
        WHEN '2' THEN 'PENDING'
        WHEN '3' THEN 'SIGNED'
        WHEN '4' THEN 'ACTIVE'
        WHEN '5' THEN 'EXP'
        WHEN '6' THEN 'UNACTIVE'
        WHEN '7' THEN 'UNACTIVE'
        ELSE 'DRAFT'
    END;
END;
IF COL_LENGTH('dbo.HopDongLaoDong', 'MaBoPhan') IS NULL
    ALTER TABLE dbo.HopDongLaoDong ADD MaBoPhan char(2) NULL;
IF OBJECT_ID('dbo.HopDongLaoDongPhuCap', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.HopDongLaoDongPhuCap
    (
        MaHopDong char(15) NOT NULL, MaPhuCap char(5) NOT NULL,
        SoTien numeric(18,2) NOT NULL, TyLe numeric(5,2) NULL,
        MucTinh int NULL, GhiChu nvarchar(max) NULL, CreatedBy nvarchar(20) NULL,
        CreatedDate datetime NULL, UpdatedBy nvarchar(20) NULL, UpdatedDate datetime NULL,
        IsActive bit NULL CONSTRAINT DF_HopDongPhuCap_IsActive DEFAULT (1)
    );
END;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('dbo.HopDongLaoDong') AND name = 'UX_HopDong_Id')
    CREATE UNIQUE INDEX UX_HopDong_Id ON dbo.HopDongLaoDong(Id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('dbo.HopDongLaoDong') AND name = 'UX_HopDong_So')
    CREATE UNIQUE INDEX UX_HopDong_So ON dbo.HopDongLaoDong(SoHopDongLaoDong);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('dbo.HopDongLaoDongPhuCap') AND name = 'UX_HopDongPhuCap')
    CREATE UNIQUE INDEX UX_HopDongPhuCap ON dbo.HopDongLaoDongPhuCap(MaHopDong, MaPhuCap);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('dbo.HopDongLaoDong') AND name = 'IX_HopDong_Expiry')
    CREATE INDEX IX_HopDong_Expiry ON dbo.HopDongLaoDong(TrangThaiHopDong, NgayKetThuc);
IF OBJECT_ID('dbo.FK_HopDong_NhanVien', 'F') IS NULL
    ALTER TABLE dbo.HopDongLaoDong WITH CHECK ADD CONSTRAINT FK_HopDong_NhanVien FOREIGN KEY (MaNhanVien) REFERENCES dbo.NhanVien(MaNhanVien);
IF OBJECT_ID('dbo.FK_HopDong_BoPhan', 'F') IS NULL
    ALTER TABLE dbo.HopDongLaoDong WITH CHECK ADD CONSTRAINT FK_HopDong_BoPhan FOREIGN KEY (MaBoPhan) REFERENCES dbo.BoPhan(MaBoPhan);
IF OBJECT_ID('dbo.FK_HopDongPhuCap_HopDong', 'F') IS NULL
    ALTER TABLE dbo.HopDongLaoDongPhuCap WITH CHECK ADD CONSTRAINT FK_HopDongPhuCap_HopDong FOREIGN KEY (MaHopDong) REFERENCES dbo.HopDongLaoDong(Id);
IF NOT EXISTS (SELECT 1 FROM sys.default_constraints d JOIN sys.columns c ON c.object_id = d.parent_object_id AND c.column_id = d.parent_column_id
    WHERE d.parent_object_id = OBJECT_ID('dbo.HopDongLaoDongPhuCap') AND c.name = 'IsActive')
    ALTER TABLE dbo.HopDongLaoDongPhuCap ADD DEFAULT (1) FOR IsActive;
-- Contract IDs are now formatted in C# from a transaction-locked yearly range.
COMMIT;
