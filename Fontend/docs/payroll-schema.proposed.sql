-- Proposed SQL Server schema. Run only after reviewing the payroll database design.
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

    CREATE TABLE dbo.KyLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_KyLuong PRIMARY KEY,
        Nam smallint NOT NULL,
        Thang tinyint NOT NULL,
        KyChamCongId bigint NOT NULL,
        TienTe char(3) NOT NULL CONSTRAINT DF_KyLuong_TienTe DEFAULT ('VND'),
        CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_KyLuong_CreatedAt DEFAULT (SYSUTCDATETIME()),
        CreatedBy nvarchar(100) NOT NULL,
        CONSTRAINT UQ_KyLuong_Thang UNIQUE (Nam, Thang),
        CONSTRAINT UQ_KyLuong_KyChamCong UNIQUE (KyChamCongId),
        CONSTRAINT CK_KyLuong_Thang CHECK (Nam BETWEEN 1900 AND 9999 AND Thang BETWEEN 1 AND 12),
        CONSTRAINT FK_KyLuong_KyChamCong FOREIGN KEY (KyChamCongId) REFERENCES dbo.KyChamCong(Id)
    );

    CREATE TABLE dbo.LanTinhLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_LanTinhLuong PRIMARY KEY,
        KyLuongId bigint NOT NULL,
        LanThu int NOT NULL,
        RequestId uniqueidentifier NOT NULL,
        TrangThai varchar(12) NOT NULL,
        HienHanh bit NOT NULL CONSTRAINT DF_LanTinhLuong_HienHanh DEFAULT (0),
        PhienBanTinh nvarchar(50) NOT NULL,
        NgayChotCongLucLayNguon datetime2(3) NOT NULL,
        CreatedAt datetime2(3) NOT NULL CONSTRAINT DF_LanTinhLuong_CreatedAt DEFAULT (SYSUTCDATETIME()),
        CreatedBy nvarchar(100) NOT NULL,
        Version rowversion NOT NULL,
        CONSTRAINT FK_LanTinhLuong_KyLuong FOREIGN KEY (KyLuongId) REFERENCES dbo.KyLuong(Id),
        CONSTRAINT UQ_LanTinhLuong_LanThu UNIQUE (KyLuongId, LanThu),
        CONSTRAINT UQ_LanTinhLuong_Request UNIQUE (KyLuongId, RequestId),
        CONSTRAINT CK_LanTinhLuong_LanThu CHECK (LanThu > 0),
        CONSTRAINT CK_LanTinhLuong_TrangThai CHECK (
            (HienHanh = 1 AND TrangThai IN ('REVIEW', 'APPROVED', 'LOCKED'))
            OR (HienHanh = 0 AND TrangThai IN ('RUNNING', 'FAILED', 'SUPERSEDED'))
        )
    );

    CREATE UNIQUE INDEX UX_LanTinhLuong_HienHanh ON dbo.LanTinhLuong(KyLuongId) WHERE HienHanh = 1;
    CREATE UNIQUE INDEX UX_LanTinhLuong_DangChay ON dbo.LanTinhLuong(KyLuongId) WHERE TrangThai = 'RUNNING';

    CREATE TABLE dbo.PhieuLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_PhieuLuong PRIMARY KEY,
        LanTinhLuongId bigint NOT NULL,
        MaNhanVien char(6) NOT NULL,
        HoTen nvarchar(200) NOT NULL,
        MaBoPhan char(2) NULL,
        TenBoPhan nvarchar(150) NULL,
        TenChucVu nvarchar(150) NULL,
        BangCongThangId bigint NULL,
        NgayCongChuan decimal(9,4) NULL,
        NgayCongThucTe decimal(9,4) NULL,
        NgayHuongLuong decimal(9,4) NULL,
        CONSTRAINT UQ_PhieuLuong_NhanVien UNIQUE (LanTinhLuongId, MaNhanVien),
        CONSTRAINT UQ_PhieuLuong_Lan_Id UNIQUE (LanTinhLuongId, Id),
        CONSTRAINT FK_PhieuLuong_LanTinh FOREIGN KEY (LanTinhLuongId) REFERENCES dbo.LanTinhLuong(Id),
        CONSTRAINT FK_PhieuLuong_NhanVien FOREIGN KEY (MaNhanVien) REFERENCES dbo.NhanVien(MaNhanVien),
        CONSTRAINT CK_PhieuLuong_Cong CHECK (NgayCongChuan >= 0 AND NgayCongThucTe >= 0 AND NgayHuongLuong >= 0)
    );

    CREATE INDEX IX_PhieuLuong_Lan_BoPhan ON dbo.PhieuLuong(LanTinhLuongId, MaBoPhan, MaNhanVien);

    CREATE TABLE dbo.PhieuLuongHopDong
    (
        PhieuLuongId bigint NOT NULL,
        TuNgay date NOT NULL,
        DenNgay date NOT NULL,
        HopDongId char(15) NOT NULL,
        LuongCoBan decimal(19,4) NOT NULL,
        LuongThuViec decimal(19,4) NULL,
        MucDongBHXH decimal(19,4) NULL,
        CONSTRAINT PK_PhieuLuongHopDong PRIMARY KEY (PhieuLuongId, TuNgay),
        CONSTRAINT FK_PhieuLuongHopDong_PhieuLuong FOREIGN KEY (PhieuLuongId) REFERENCES dbo.PhieuLuong(Id),
        CONSTRAINT FK_PhieuLuongHopDong_HopDong FOREIGN KEY (HopDongId) REFERENCES dbo.HopDongLaoDong(Id),
        CONSTRAINT CK_PhieuLuongHopDong_Ngay CHECK (TuNgay <= DenNgay),
        CONSTRAINT CK_PhieuLuongHopDong_Tien CHECK (LuongCoBan >= 0 AND LuongThuViec >= 0 AND MucDongBHXH >= 0)
    );

    CREATE TABLE dbo.PhieuLuongKhoan
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_PhieuLuongKhoan PRIMARY KEY,
        PhieuLuongId bigint NOT NULL,
        KhoaDong varchar(120) NOT NULL,
        MaKhoan varchar(40) NOT NULL,
        TenKhoan nvarchar(150) NOT NULL,
        Nhom char(1) NOT NULL, -- E: income, D: employee deduction, C: employer cost
        SoTien decimal(19,4) NOT NULL,
        SoLuong decimal(19,6) NULL,
        DonGia decimal(19,6) NULL,
        TyLe decimal(19,8) NULL,
        LoaiNguon varchar(40) NOT NULL,
        ThamChieuNguon nvarchar(120) NULL,
        MaHopDongNguon char(15) NULL,
        MaPhuCapNguon char(5) NULL,
        KhoanGocId bigint NULL,
        CONSTRAINT UQ_PhieuLuongKhoan_Dong UNIQUE (PhieuLuongId, KhoaDong),
        CONSTRAINT FK_PhieuLuongKhoan_PhieuLuong FOREIGN KEY (PhieuLuongId) REFERENCES dbo.PhieuLuong(Id),
        CONSTRAINT FK_PhieuLuongKhoan_Goc FOREIGN KEY (KhoanGocId) REFERENCES dbo.PhieuLuongKhoan(Id),
        CONSTRAINT FK_PhieuLuongKhoan_PhuCapHopDong FOREIGN KEY (MaHopDongNguon, MaPhuCapNguon)
            REFERENCES dbo.HopDongLaoDongPhuCap(MaHopDong, MaPhuCap),
        CONSTRAINT CK_PhieuLuongKhoan_Nhom CHECK (Nhom IN ('E', 'D', 'C')),
        CONSTRAINT CK_PhieuLuongKhoan_NguonPhuCap CHECK (
            (LoaiNguon = 'PHU_CAP_HOP_DONG' AND Nhom = 'E'
                AND MaHopDongNguon IS NOT NULL AND MaPhuCapNguon IS NOT NULL)
            OR (LoaiNguon <> 'PHU_CAP_HOP_DONG'
                AND MaHopDongNguon IS NULL AND MaPhuCapNguon IS NULL)
        )
    );

    CREATE INDEX IX_PhieuLuongKhoan_PhuCapHopDong
        ON dbo.PhieuLuongKhoan(MaHopDongNguon, MaPhuCapNguon)
        WHERE MaHopDongNguon IS NOT NULL;

    CREATE TABLE dbo.LoiTinhLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_LoiTinhLuong PRIMARY KEY,
        LanTinhLuongId bigint NOT NULL,
        PhieuLuongId bigint NULL,
        MaLoi varchar(50) NOT NULL,
        ChanDuyet bit NOT NULL,
        NoiDung nvarchar(500) NOT NULL,
        CONSTRAINT FK_LoiTinhLuong_LanTinh FOREIGN KEY (LanTinhLuongId) REFERENCES dbo.LanTinhLuong(Id),
        CONSTRAINT FK_LoiTinhLuong_PhieuLuong FOREIGN KEY (LanTinhLuongId, PhieuLuongId)
            REFERENCES dbo.PhieuLuong(LanTinhLuongId, Id)
    );

    CREATE INDEX IX_LoiTinhLuong_Lan_ChanDuyet ON dbo.LoiTinhLuong(LanTinhLuongId, ChanDuyet);

    CREATE TABLE dbo.NhatKyLuong
    (
        Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_NhatKyLuong PRIMARY KEY,
        LanTinhLuongId bigint NOT NULL,
        HanhDong varchar(30) NOT NULL,
        NguoiThucHien nvarchar(100) NOT NULL,
        LyDo nvarchar(500) NULL,
        XayRaLuc datetime2(3) NOT NULL CONSTRAINT DF_NhatKyLuong_XayRaLuc DEFAULT (SYSUTCDATETIME()),
        CONSTRAINT FK_NhatKyLuong_LanTinh FOREIGN KEY (LanTinhLuongId) REFERENCES dbo.LanTinhLuong(Id)
    );

    CREATE INDEX IX_NhatKyLuong_Lan ON dbo.NhatKyLuong(LanTinhLuongId, Id);

    EXEC sys.sp_executesql N'
        CREATE VIEW dbo.VwTongHopPhieuLuong AS
        SELECT p.Id AS PhieuLuongId, p.LanTinhLuongId, p.MaNhanVien,
               t.Gross, t.KhauTru, CONVERT(decimal(28,4), t.Gross) - CONVERT(decimal(28,4), t.KhauTru) AS Net, t.ChiPhiDoanhNghiep
        FROM dbo.PhieuLuong AS p
        CROSS APPLY (
            SELECT
                COALESCE(SUM(CASE WHEN k.Nhom = ''E'' THEN k.SoTien ELSE 0 END), 0) AS Gross,
                COALESCE(SUM(CASE WHEN k.Nhom = ''D'' THEN k.SoTien ELSE 0 END), 0) AS KhauTru,
                COALESCE(SUM(CASE WHEN k.Nhom = ''C'' THEN k.SoTien ELSE 0 END), 0) AS ChiPhiDoanhNghiep
            FROM dbo.PhieuLuongKhoan AS k
            WHERE k.PhieuLuongId = p.Id
        ) AS t;
    ';

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
