SELECT TD.Id AS TuyenDungId,
       TD.MaNhanVien,
       TD.Ho,
       TD.TenDem,
       TD.Ten,
       LTRIM(RTRIM(CONCAT(TD.Ho, N' ', NULLIF(TD.TenDem, N''), N' ', TD.Ten))) AS HoTen,
       TD.GioiTinh,
       TD.NgaySinh,
       TD.SoDienThoai,
       TD.Email,
       TD.SoCCCD,
    TD.NgayCap,
    TD.NoiCap,
       TD.MaBoPhanDuKien AS MaBoPhan,
       BP.TenBoPhan,
       TD.MaChucVuDuKien AS MaChucVu,
       CV.TenChucVu,
       TD.NgayTiepNhan,
       TD.NgayBatDauLamViec,
       TD.TrangThai
FROM TiepNhanNhanSu TD
LEFT JOIN BoPhan BP ON BP.MaBoPhan = TD.MaBoPhanDuKien
LEFT JOIN ChucVu CV ON CV.MaChucVu = TD.MaChucVuDuKien
WHERE TD.Id = @Id
  AND TD.TrangThai = '5'
  AND NOT EXISTS (SELECT 1 FROM dbo.NhanVien NV WHERE NV.MaNhanVien = TD.MaNhanVien);
