-- Run manually when provisioning. Existing tables and data are preserved.
IF OBJECT_ID(N'dbo.ChucVu', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ChucVu
    (
        MaChucVu char(4) NOT NULL PRIMARY KEY CLUSTERED,
        MaBoPhan char(2) NULL,
        TenChucVu nvarchar(50) NOT NULL,
        PhuCapChucVu decimal(12, 2) NULL,
        LuongCoBan decimal(12, 2) NULL,
        HeSoLuong decimal(12, 2) NULL
    );
END;
IF COL_LENGTH(N'dbo.ChucVu', N'MaBoPhan') IS NULL
    ALTER TABLE dbo.ChucVu ADD MaBoPhan char(2) NULL;
GO

IF OBJECT_ID(N'dbo.BoPhan', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.BoPhan
    (
        MaBoPhan char(2) NOT NULL PRIMARY KEY CLUSTERED,
        TenBoPhan nvarchar(50) NOT NULL,
        TruongBoPhan char(6) NULL
    );
END;
GO
