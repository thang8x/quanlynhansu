-- Execute in a disposable database only. No application data is needed.
SET NOCOUNT ON;
CREATE TABLE dbo.KyChamCong (
    Id bigint PRIMARY KEY, TuNgay date, DenNgay date, TrangThai char(1), NgayChot datetime, NgayKhoa datetime
);
CREATE TABLE dbo.BangTongHopCongNgay (
    Id bigint PRIMARY KEY, KyChamCongId bigint NOT NULL, NgayChamCong date, BangPhanCaId bigint, MaNhanVien char(6),
    MaBoPhan char(2), MaCa char(5), LoaiHinhLamViec char(1), ToanCa bit, MaLoaiNghiPhep char(5),
    NgayGioVaoThucTe datetime, NgayGioRaThucTe datetime, SoPhutVaoTre int, SoPhutVeSom int, NgayLe bit,
    GioBatDau time, GioKetThuc time, TinhCaDem bit
);
GO
CREATE VIEW dbo.VwBangChamCongNgay AS
    SELECT Id, KyChamCongId, MaNhanVien, MaBoPhan, MaCa, LoaiHinhLamViec, ToanCa, MaLoaiNghiPhep,
           NgayGioVaoThucTe, NgayGioRaThucTe, SoPhutVaoTre, SoPhutVeSom, NgayLe, GioBatDau, GioKetThuc, TinhCaDem
    FROM dbo.BangTongHopCongNgay;
GO
CREATE TABLE dbo.PhanCongCa (
    Id bigint PRIMARY KEY, NgayLamViec date, MaNhanVien char(6), MaCa char(5), TrangThai char(1),
    ThoiGianBatDau datetime, ThoiGianKetThuc datetime
);
CREATE TABLE dbo.NgayLe (TuNgay date, DenNgay date, TrangThai bit);
CREATE TABLE dbo.NhanVienNghiPhep (MaNhanVien char(6), TinhTrang char(1), NgayDuyet datetime, TuNgay datetime, DenNgay datetime);
CREATE TABLE dbo.NhanVienTangCa (MaNhanVien char(6), NgayDuyet datetime, SoPhutDuyet int, TuNgay datetime, DenNgay datetime);
CREATE TABLE dbo.NhanVien (MaNhanVien char(6), Ho nvarchar(20), TenDem nvarchar(20), Ten nvarchar(20), NgaySinh date, GioiTinh char(1));
CREATE TABLE dbo.BoPhan (MaBoPhan char(2), TenBoPhan nvarchar(20));
CREATE TABLE dbo.QuyTacKiemTraChotCong (
    MaQuyTac char(2) PRIMARY KEY, NoiDungQuyTac nvarchar(max), TruTuong bit, BoSungCong bit, BoSungTangCa bit, ChanChotCong bit
);
CREATE TABLE dbo.KiemTraCong (
    KiemTraKyCongId bigint PRIMARY KEY, KyChamCongId bigint, NgayKiemTra date,
    TongSoNhanVien int, TongSoCongHanhChinh int, TongSoCongXoayCa int,
    TongCongDat int, TongCongKhongDat int, NgayKiemTraGanNhat datetime,
    ChayKiemTraLanThu int, SanSangChotCong bit, NgayChotKyChamCong date,
    CreatedAt datetime, CreatedBy nvarchar(20), UpdatedAt datetime, UpdatedBy nvarchar(20)
);
CREATE TABLE dbo.KiemTraCongSummary (
    Id bigint PRIMARY KEY, KyChamCongId bigint NOT NULL, TongSoNhanVien int NOT NULL,
    SoCongDat int NOT NULL, SoCongKhongDat int NOT NULL, SoCongCanBoSung int,
    SoCongCanBoSungTangCa int, SoCongCanLogPhep int, SanSangChotCong bit NOT NULL,
    KiemTraLanThu int NOT NULL, NgayKiemTraMotNhat datetime NOT NULL, CreatedAt datetime, CreatedBy nvarchar(20),
    UpdatedAt datetime, UpdatedBy nvarchar(20)
);
CREATE TABLE dbo.KiemTraCongChiTiet (
    KiemTraKyCongDetailId bigint IDENTITY PRIMARY KEY, KiemTraKyCongId bigint REFERENCES dbo.KiemTraCong,
    MaNhanVien char(6) NOT NULL, MaBoPhan char(2), MaCa char(5), CongDat bit NOT NULL, MaLoi char(2),
    BoSungCong bit NOT NULL, BoSungNghiPhepRefId bigint, BoSungTangCa bit NOT NULL, TangCaRefId bigint,
    SoPhutTre int NOT NULL, SoPhutVeSom int NOT NULL, CoBiTruLuong bit NOT NULL, BangChamCongNgayId bigint, NgayChamCong date,
    BoSungCa bit NOT NULL, MaCanhBao varchar(50), NgayKiemTra datetime2(3)
);
INSERT dbo.KyChamCong (Id, TuNgay, DenNgay, TrangThai) VALUES
    (42, '20261116', '20261116', 'O'), (43, '20261117', '20261117', 'O');
INSERT dbo.KiemTraCong (KiemTraKyCongId, KyChamCongId, TongCongKhongDat) VALUES (7,42,1);
INSERT dbo.KiemTraCongChiTiet (KiemTraKyCongId, MaNhanVien, CongDat, MaLoi, BoSungCong, BoSungTangCa,
                               SoPhutTre, SoPhutVeSom, CoBiTruLuong, BoSungCa)
VALUES (7,'NV0001',0,'E3',1,0,0,0,0,0);
INSERT dbo.QuyTacKiemTraChotCong VALUES
    ('E1', 'E1', 0, 1, 0, 1), ('E5', 'E5', 0, 1, 0, 1), ('E6', 'E6', 0, 1, 0, 1),
    ('E4', 'E4', 1, 1, 0, 0), ('E2', 'E2', 1, 1, 0, 0), ('E3', 'E3', 1, 1, 0, 0),
    ('W1', 'W1', 0, 0, 1, 0), ('W2', 'W2', 0, 0, 1, 1), ('W3', 'W3', 0, 0, 1, 1), ('W4', 'W4', 0, 0, 1, 0),
    ('N1', 'N1', 0, 0, 0, 0), ('N2', 'N2', 0, 0, 0, 0), ('N3', 'N3', 0, 0, 0, 0);
INSERT dbo.PhanCongCa VALUES (2,'20261116','NV0001','HC','4','2026-11-16T08:00:00','2026-11-16T16:00:00');
INSERT dbo.BangTongHopCongNgay VALUES
    (10,42,'20261116',2,'NV0001','01','HC','1',0,NULL,
     '2026-11-16T08:15:00','2026-11-16T16:00:00',15,0,0,'08:00','16:00',0);
GO
