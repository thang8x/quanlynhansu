-- A single read snapshot keeps all dashboard totals and distributions consistent.
DECLARE @Today date = CONVERT(date, GETDATE());
SELECT H.MaNhanVien, H.MaLoaiHopDong, H.MaBoPhan, H.TrangThaiHopDong, H.NgayKetThuc,
       CASE WHEN H.TrangThaiHopDong = 'ACTIVE' AND H.NgayBatDau <= @Today
           AND (H.NgayKetThuc IS NULL OR H.NgayKetThuc >= @Today) THEN 1 ELSE 0 END AS DangHieuLuc
INTO #ContractStatistics
FROM dbo.HopDongLaoDong H;

SELECT COUNT(DISTINCT H.MaNhanVien) AS TongNhanVien, COUNT(*) AS TongHopDong,
       COALESCE(SUM(H.DangHieuLuc), 0) AS DangHieuLuc,
       COALESCE(SUM(CASE WHEN H.DangHieuLuc = 1 AND H.NgayKetThuc BETWEEN @Today AND DATEADD(DAY, 30, @Today) THEN 1 ELSE 0 END), 0) AS SapHetHan,
       COALESCE(SUM(CASE WHEN H.TrangThaiHopDong = 'PENDING' THEN 1 ELSE 0 END), 0) AS ChoKy,
       (SELECT COUNT(*) FROM (SELECT MaNhanVien FROM #ContractStatistics GROUP BY MaNhanVien HAVING SUM(DangHieuLuc) > 1) A) AS NhanVienNhieuHopDongHieuLuc,
       @Today AS NgayThongKe
FROM #ContractStatistics H;

SELECT COALESCE(NULLIF(RTRIM(A.MaLoaiHopDong), ''), '__NONE') AS Ma,
       COALESCE(NULLIF(LTRIM(RTRIM(M.TenGiaTri)), ''), NULLIF(RTRIM(A.MaLoaiHopDong), ''), N'Chưa xác định loại') AS Ten,
       A.SoLuong, A.DangHieuLuc, A.ChoKy
FROM (
    SELECT MaLoaiHopDong, COUNT(*) AS SoLuong, SUM(DangHieuLuc) AS DangHieuLuc,
           SUM(CASE WHEN TrangThaiHopDong = 'PENDING' THEN 1 ELSE 0 END) AS ChoKy
    FROM #ContractStatistics GROUP BY MaLoaiHopDong
) A
LEFT JOIN dbo.MasterCode M ON M.MaKey = A.MaLoaiHopDong
ORDER BY A.SoLuong DESC, A.MaLoaiHopDong;

SELECT COALESCE(NULLIF(RTRIM(A.MaBoPhan), ''), '__NONE') AS Ma,
       COALESCE(NULLIF(LTRIM(RTRIM(B.TenBoPhan)), ''), NULLIF(RTRIM(A.MaBoPhan), ''), N'Chưa phân bộ phận') AS Ten,
       A.SoLuong, A.DangHieuLuc, A.ChoKy
FROM (
    SELECT MaBoPhan, COUNT(*) AS SoLuong, SUM(DangHieuLuc) AS DangHieuLuc,
           SUM(CASE WHEN TrangThaiHopDong = 'PENDING' THEN 1 ELSE 0 END) AS ChoKy
    FROM #ContractStatistics GROUP BY MaBoPhan
) A
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan = A.MaBoPhan
ORDER BY A.SoLuong DESC, A.MaBoPhan;
