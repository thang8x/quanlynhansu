SELECT H.*, LTRIM(RTRIM(CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten))) AS TenNhanVien,
       L.TenGiaTri AS TenLoaiHopDong, C.TenChucVu,
       DATEDIFF(DAY, CAST(GETDATE() AS date), H.NgayKetThuc) AS SoNgayConLai
FROM dbo.HopDongLaoDong H WITH (UPDLOCK, HOLDLOCK)
LEFT JOIN dbo.NhanVien N ON N.MaNhanVien = H.MaNhanVien
LEFT JOIN dbo.MasterCode L ON L.MaKey = H.MaLoaiHopDong
LEFT JOIN dbo.ChucVu C ON C.MaChucVu = H.MaChucVu
WHERE H.Id = @Id;
