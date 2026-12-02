SELECT
    pc.Id,
    pc.NgayLamViec,
    pc.MaNhanVien, pc.MaNhanVienThaThe, pc.GioCongChuan, pc.HeSoCa, pc.IsLocked,
    LTRIM(RTRIM(CONCAT(nv.Ho, N' ', NULLIF(nv.TenDem, N''), N' ', nv.Ten))) AS HoTen,
    pc.MaBoPhan,
    bp.TenBoPhan,
    pc.MaChucVu,
    cv.TenChucVu,
    pc.MaCa,
    ca.TenCa,
    ca.KyHieuCa,
    pc.ThoiGianBatDau, pc.ThoiGianKetThuc,
    CONVERT(bit, CASE WHEN CONVERT(date, pc.ThoiGianKetThuc) > CONVERT(date, pc.ThoiGianBatDau) THEN 1 ELSE 0 END) AS QuaNgay,
    pc.TrangThai,
    pc.NguonPhanCong,
    pc.ToanCa,
    pc.MaLoaiNghiPhep,
    pc.GhiChu
FROM dbo.PhanCongCa AS pc
INNER JOIN dbo.NhanVien AS nv
    ON nv.MaNhanVien = pc.MaNhanVien
LEFT JOIN dbo.BoPhan AS bp
    ON bp.MaBoPhan = pc.MaBoPhan
LEFT JOIN dbo.ChucVu AS cv
    ON cv.MaChucVu = pc.MaChucVu
LEFT JOIN dbo.CaLamViec AS ca
    ON ca.MaCa = pc.MaCa
WHERE pc.NgayLamViec BETWEEN @TuNgay AND @DenNgay
  AND (@MaBoPhan IS NULL OR pc.MaBoPhan = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR pc.MaNhanVien = @MaNhanVien)
  AND (@TrangThai IS NULL OR pc.TrangThai = @TrangThai)
ORDER BY pc.NgayLamViec, pc.MaBoPhan, pc.MaNhanVien, pc.Id
OPTION (RECOMPILE);