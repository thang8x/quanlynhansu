-- Read projection only. One row per contract; recruitment fallback cannot multiply rows.
DECLARE @Today date = CONVERT(date, GETDATE());
SELECT H.*,
       LTRIM(RTRIM(CASE WHEN N.MaNhanVien IS NOT NULL
           THEN CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten)
           ELSE CONCAT(T.Ho, N' ', NULLIF(T.TenDem, N''), N' ', T.Ten) END)) AS TenNhanVien,
       L.TenGiaTri AS TenLoaiHopDong, B.TenBoPhan, C.TenChucVu,
       CAST(CASE WHEN H.TrangThaiHopDong = 'ACTIVE' AND H.NgayBatDau <= @Today
           AND (H.NgayKetThuc IS NULL OR H.NgayKetThuc >= @Today) THEN 1 ELSE 0 END AS int) AS DangHieuLuc,
       DATEDIFF(DAY, @Today, H.NgayKetThuc) AS SoNgayConLai
INTO #ContractBrowse
FROM dbo.HopDongLaoDong H
LEFT JOIN dbo.NhanVien N ON N.MaNhanVien = H.MaNhanVien
OUTER APPLY (SELECT TOP (1) R.Ho, R.TenDem, R.Ten FROM dbo.TiepNhanNhanSu R
             WHERE R.MaNhanVien = H.MaNhanVien ORDER BY R.Id DESC) T
LEFT JOIN dbo.MasterCode L ON L.MaKey = H.MaLoaiHopDong
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan = H.MaBoPhan
LEFT JOIN dbo.ChucVu C ON C.MaChucVu = H.MaChucVu;
CREATE INDEX IX_ContractBrowse_Employee ON #ContractBrowse(MaNhanVien);

