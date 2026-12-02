SELECT TD.Id AS TuyenDungId,
       TD.MaNhanVien,
       LTRIM(RTRIM(CONCAT(TD.Ho, N' ', NULLIF(TD.TenDem, N''), N' ', TD.Ten))) AS HoTen,
       TD.MaBoPhanDuKien AS MaBoPhan,
       BP.TenBoPhan,
       TD.MaChucVuDuKien AS MaChucVu,
       CV.TenChucVu,
       TD.NgayBatDauLamViec,
       TD.TongThuNhapThoaThuan,
       TD.LuongCoBan,
       TD.LuongThuViec,
       TD.TrangThai
FROM TiepNhanNhanSu TD
LEFT JOIN BoPhan BP ON BP.MaBoPhan = TD.MaBoPhanDuKien
LEFT JOIN ChucVu CV ON CV.MaChucVu = TD.MaChucVuDuKien
WHERE TD.Id = @Id
  AND TD.TrangThai = '5';
