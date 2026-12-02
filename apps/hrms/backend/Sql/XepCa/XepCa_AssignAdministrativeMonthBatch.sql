SET NOCOUNT ON;
DECLARE @Planned TABLE
(
    RowNo int NOT NULL PRIMARY KEY, Id bigint NOT NULL, NgayLamViec date NOT NULL,
    MaNhanVien char(6) NOT NULL, MaCa char(5) NOT NULL, MaBoPhan char(2) NULL, MaChucVu char(4) NULL,
    ThoiGianBatDau datetime2(0) NOT NULL, ThoiGianKetThuc datetime2(0) NOT NULL,
    TrangThai char(1) NOT NULL, NguonPhanCong char(1) NOT NULL, ToanCa bit NOT NULL,
    MaLoaiNghiPhep char(5) NULL, GioCongChuan decimal(5,2) NOT NULL, HeSoCa decimal(3,2) NOT NULL, IsLocked bit NOT NULL
);
INSERT @Planned
SELECT CONVERT(int, j.[key]), NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence OVER (ORDER BY CONVERT(int, j.[key])),
       r.NgayLamViec, r.MaNhanVien, r.MaCa, r.MaBoPhan, r.MaChucVu, r.ThoiGianBatDau, r.ThoiGianKetThuc,
       r.TrangThai, r.NguonPhanCong, r.ToanCa, r.MaLoaiNghiPhep, r.GioCongChuan, r.HeSoCa, r.IsLocked
FROM OPENJSON(@Rows) j
CROSS APPLY OPENJSON(j.value) WITH
(
    NgayLamViec date, MaNhanVien char(6), MaCa char(5), MaBoPhan char(2), MaChucVu char(4),
    ThoiGianBatDau datetime2(0), ThoiGianKetThuc datetime2(0), TrangThai char(1), NguonPhanCong char(1),
    ToanCa bit, MaLoaiNghiPhep char(5), GioCongChuan decimal(5,2), HeSoCa decimal(3,2), IsLocked bit
) r;

INSERT dbo.PhanCongCa
    (Id, NgayLamViec, MaNhanVien, MaCa, MaBoPhan, MaChucVu, ThoiGianBatDau, ThoiGianKetThuc,
     TrangThai, NguonPhanCong, ToanCa, MaLoaiNghiPhep, GhiChu, CreatedAt, CreatedBy, GioCongChuan, HeSoCa, IsLocked)
SELECT Id, NgayLamViec, MaNhanVien, MaCa, MaBoPhan, MaChucVu, ThoiGianBatDau, ThoiGianKetThuc,
       TrangThai, NguonPhanCong, ToanCa, MaLoaiNghiPhep, NULL, @Now, @User, GioCongChuan, HeSoCa, IsLocked
FROM @Planned;

SELECT Id, RTRIM(MaNhanVien) AS MaNhanVien, NgayLamViec, N'' AS Message FROM @Planned ORDER BY RowNo;
