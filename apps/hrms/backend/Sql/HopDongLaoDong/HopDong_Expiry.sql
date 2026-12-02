SELECT H.*, LTRIM(RTRIM(CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten))) AS TenNhanVien,
       L.TenGiaTri AS TenLoaiHopDong, C.TenChucVu,
       DATEDIFF(DAY, CAST(GETDATE() AS date), H.NgayKetThuc) AS SoNgayConLai
FROM dbo.HopDongLaoDong H
LEFT JOIN dbo.NhanVien N ON N.MaNhanVien = H.MaNhanVien
LEFT JOIN dbo.MasterCode L ON L.MaKey = H.MaLoaiHopDong
LEFT JOIN dbo.ChucVu C ON C.MaChucVu = H.MaChucVu
WHERE H.TrangThaiHopDong = 'ACTIVE' AND H.NgayKetThuc >= CAST(GETDATE() AS date) AND H.NgayKetThuc <= DATEADD(DAY, 30, CAST(GETDATE() AS date)) ORDER BY H.NgayKetThuc, H.Id;
