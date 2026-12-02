SELECT
    nv.MaNhanVien,
    LTRIM(RTRIM(CONCAT(nv.Ho, N' ', NULLIF(nv.TenDem, N''), N' ', nv.Ten))) HoTen,
    j.MaBoPhan,
    bp.TenBoPhan,
    j.MaChucVu,
    cv.TenChucVu,
    pc.NgayLamViec
FROM dbo.NhanVien nv
JOIN dbo.NhanVienCongViec j ON j.MaNhanVien = nv.MaNhanVien AND j.IsActive = 1
LEFT JOIN dbo.BoPhan bp ON bp.MaBoPhan = j.MaBoPhan
LEFT JOIN dbo.ChucVu cv ON cv.MaChucVu = j.MaChucVu
LEFT JOIN dbo.PhanCongCa pc ON pc.MaNhanVien = nv.MaNhanVien
    AND pc.TrangThai <> '5'
    AND pc.NgayLamViec >= @TuNgay
    AND pc.NgayLamViec < @DenNgay
WHERE nv.TrangThaiNhanVien = @ActiveStatus
  AND (nv.NgayNghiViec IS NULL OR nv.NgayNghiViec > CONVERT(date, GETDATE()))
  AND (@MaBoPhan IS NULL OR j.MaBoPhan = @MaBoPhan)
  AND (@Keyword IS NULL OR nv.MaNhanVien LIKE N'%' + @Keyword + N'%' OR CONCAT(nv.Ho, N' ', nv.TenDem, N' ', nv.Ten) LIKE N'%' + @Keyword + N'%')
GROUP BY nv.MaNhanVien, CONCAT(nv.Ho, N' ', NULLIF(nv.TenDem, N''), N' ', nv.Ten), j.MaBoPhan, bp.TenBoPhan, j.MaChucVu, cv.TenChucVu, pc.NgayLamViec
HAVING COUNT(DISTINCT pc.NgayLamViec) < 6
ORDER BY j.MaBoPhan, nv.MaNhanVien, pc.NgayLamViec OPTION (RECOMPILE);
