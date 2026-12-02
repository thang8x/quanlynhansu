CREATE TABLE dbo.NhanVien (MaNhanVien char(6) PRIMARY KEY, TrangThaiNhanVien char(1),
    NgayTuyenDung date, NgayNghiViec date);
CREATE TABLE dbo.BoPhan (MaBoPhan char(2) PRIMARY KEY, TruongBoPhan char(6));
CREATE TABLE dbo.KyChamCong (Id bigint PRIMARY KEY, TrangThai char(1), TuNgay date, DenNgay date);
CREATE TABLE dbo.PhanCongCa (Id bigint NOT NULL, NgayLamViec date NOT NULL, MaNhanVien char(6), MaCa char(5),
    MaBoPhan char(2), MaLoaiNghiPhep char(2), TrangThai char(1), ThoiGianBatDau datetime, ThoiGianKetThuc datetime,
    PRIMARY KEY (NgayLamViec, Id));
CREATE TABLE dbo.BangChamCongNgay (Id bigint PRIMARY KEY, KyChamCongId bigint NOT NULL, MaNhanVien char(6) NOT NULL,
    NgayChamCong date NOT NULL, MaBoPhan char(2), BangCaId bigint, MaCa char(5), IsLocked bit NOT NULL,
    TrangThaiChamCong varchar(20) NOT NULL, SoPhutTangCa int NOT NULL, SoPhutTangCaDuyet int NOT NULL,
    ThoiGianBatDauCa datetime2(0), ThoiGianKetThucCa datetime2(0), GioVaoThucTe datetime2(0),
    GioRaThucTe datetime2(0), SoLuotQuet int NOT NULL,
    UNIQUE (KyChamCongId, MaNhanVien, NgayChamCong));
CREATE TABLE dbo.DoiSoatCong (Id bigint PRIMARY KEY, KyChamCongId bigint, MaBoPhan char(2), PhamVi varchar(15),
    TrangThai varchar(20), KetThucLuc datetime2(3), DaChot bit);
CREATE TABLE dbo.NhanVienTangCa (
    Id bigint IDENTITY PRIMARY KEY, NgayDangKyTangCa date NOT NULL, MaNhanVien char(6) NOT NULL,
    LoaiTangCa char(2) NOT NULL, CaLamViecChinh char(5) NOT NULL, PhanCongCaId bigint NOT NULL, ChamCongNgayId bigint NULL,
    LyDoTangCa nvarchar(max) NULL, TuNgay datetime NULL, DenNgay datetime NULL, QuaDem bit NULL DEFAULT 0,
    NgayLe bit NULL DEFAULT 0, TyLeLuong decimal(10,2) NULL DEFAULT 0, SoPhutThucTe int NULL, SoPhutDuyet int NULL,
    DaDuyet nvarchar(20) NOT NULL DEFAULT 'DRAFT', NgayDuyet datetime NULL, TruongBoPhan char(6) NULL,
    RequestedByHod char(6) NULL, NguonDoiSoatId char(6) NULL, Version int NOT NULL DEFAULT 0,
    CreatedAt datetime NULL, CreatedBy nvarchar(20) NULL, UpdatedAt datetime NULL, UpdatedBy nvarchar(20) NULL
);
INSERT dbo.NhanVien VALUES ('NV01','1','2026-01-01',NULL), ('NV02','1','2026-01-01',NULL);
INSERT dbo.BoPhan VALUES ('01','HOD01'), ('02','HOD02');
INSERT dbo.KyChamCong VALUES (1,'O','2026-11-01','2026-11-30'), (2,'C','2026-12-01','2026-12-31'),
    (3,'O','2026-11-01','2026-11-30');
INSERT dbo.PhanCongCa VALUES
    (10,'2026-11-13','NV01','CA1','01',NULL,'2','2026-11-13T08:00:00','2026-11-13T17:00:00'),
    (11,'2026-11-13','NV02','CA1','02',NULL,'2','2026-11-13T08:00:00','2026-11-13T17:00:00'),
    (10,'2026-11-14','NV01','CA3','01',NULL,'2','2026-11-14T22:00:00','2026-11-15T06:00:00'),
    (13,'2026-12-01','NV01','CA1','01',NULL,'2','2026-12-01T08:00:00','2026-12-01T17:00:00');
INSERT dbo.BangChamCongNgay VALUES
    (20,1,'NV01','2026-11-14','01',10,'CA3',0,'BINH_THUONG',120,30,
        '2026-11-14T22:00:00','2026-11-15T06:00:00','2026-11-14T22:00:00','2026-11-15T08:00:00',2),
    (21,3,'NV01','2026-11-14','01',10,'CA3',1,'BINH_THUONG',60,0,NULL,NULL,NULL,NULL,0),
    (22,1,'NV02','2026-11-13','02',11,'CA1',0,'CAN_KIEM_TRA',0,0,NULL,NULL,NULL,NULL,0);
