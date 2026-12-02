DECLARE @History TABLE (Id char(15) PRIMARY KEY);

INSERT INTO @History (Id)
SELECT H.Id
FROM dbo.HopDongLaoDong H
WHERE H.MaNhanVien = @MaNhanVien

SELECT H.*, LTRIM(RTRIM(CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten))) AS TenNhanVien,
       L.TenGiaTri AS TenLoaiHopDong, B.TenBoPhan, C.TenChucVu,
       DATEDIFF(DAY, CAST(GETDATE() AS date), H.NgayKetThuc) AS SoNgayConLai
FROM @History S
JOIN dbo.HopDongLaoDong H ON H.Id = S.Id
LEFT JOIN dbo.NhanVien N ON N.MaNhanVien = H.MaNhanVien
LEFT JOIN dbo.MasterCode L ON L.MaKey = H.MaLoaiHopDong
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan = H.MaBoPhan
LEFT JOIN dbo.ChucVu C ON C.MaChucVu = H.MaChucVu
ORDER BY H.NgayKyHopDong DESC, H.Id DESC;

SELECT P.*, COALESCE(D.TenPhuCap, M.TenGiaTri) AS TenPhuCap
FROM @History S
JOIN dbo.HopDongLaoDongPhuCap P ON P.MaHopDong = S.Id
LEFT JOIN dbo.DanhMucPhuCap D ON D.MaPhuCap = P.MaPhuCap
LEFT JOIN dbo.MasterCode M ON M.MaKey = P.MaPhuCap AND D.TenPhuCap IS NULL
ORDER BY P.MaHopDong, P.MaPhuCap;
