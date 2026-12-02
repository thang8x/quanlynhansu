SELECT
    TD.Id,
    TD.MaNhanVien,
    TD.NgayTiepNhanHoSo,
    TD.NgayTiepNhan,
    TD.CreatedAt, TD.CreatedBy, TD.UpdatedAt, TD.UpdatedBy,
    CAST(CASE WHEN EXISTS (SELECT 1 FROM dbo.NhanVien NV WHERE NV.MaNhanVien = TD.MaNhanVien) THEN 1 ELSE 0 END AS bit) AS DaTaoHoSoNhanVien,
    TD.Ho,
    TD.TenDem,
    TD.Ten,
    HT.HoTen,
    TD.GioiTinh,
    TD.NgaySinh,
    TD.SoCCCD, TD.NgayCap, TD.NoiCap,
    TD.SoDienThoai,
    TD.Email,
    TD.TongThuNhapThoaThuan,
    TD.LuongCoBan,
    TD.LuongThuViec,
    TD.TiepNhan,
    TD.MaBoPhanDuKien,
    BP.TenBoPhan,
    TD.MaChucVuDuKien,
    CV.TenChucVu,
    TD.NgayBatDauLamViec,
    TD.TrangThai,
    TD.GhiChu,
    TD.HodApprovedDate,
    TD.HodApprovedBy,
    TD.HrApprovedDate,
    TD.HrApprovedBy,
    TD.OwnerSignedDate
FROM dbo.TiepNhanNhanSu TD
LEFT JOIN dbo.BoPhan BP ON BP.MaBoPhan = TD.MaBoPhanDuKien
LEFT JOIN dbo.ChucVu CV ON CV.MaChucVu = TD.MaChucVuDuKien
CROSS APPLY
(
    SELECT LTRIM(RTRIM(CONCAT(
        LTRIM(RTRIM(TD.Ho)), N' ',
        CASE WHEN LTRIM(RTRIM(TD.TenDem)) = N'' THEN N''
             ELSE LTRIM(RTRIM(TD.TenDem)) + N' ' END,
        LTRIM(RTRIM(TD.Ten))))) AS HoTen
) HT
WHERE NOT EXISTS (SELECT 1 FROM dbo.NhanVien NV WHERE NV.MaNhanVien = TD.MaNhanVien) AND TD.Id = @Id AND TD.TrangThai = '5';

