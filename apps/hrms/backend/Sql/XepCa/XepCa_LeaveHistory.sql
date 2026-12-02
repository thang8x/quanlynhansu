SELECT p.Id,p.MaNhanVien,
    LTRIM(RTRIM(CONCAT(n.Ho,N' ',NULLIF(n.TenDem,N''),N' ',n.Ten))) AS HoTen,
    j.MaBoPhan,b.TenBoPhan,p.NgayDangKyLichNghi,p.TuNgay,p.DenNgay,
    p.LyDoNghi,p.LoaiNghiPhep,l.TenLoaiNghi,p.SoNgayNghi,p.TinhTrang,p.CreatedBy,p.CreatedAt
FROM dbo.NhanVienNghiPhep p
LEFT JOIN dbo.NhanVien n ON n.MaNhanVien=p.MaNhanVien
OUTER APPLY (
    SELECT TOP (1) c.MaBoPhan
    FROM dbo.NhanVienCongViec c
    WHERE c.MaNhanVien=p.MaNhanVien AND c.IsActive=1
    ORDER BY c.Id DESC
) j
LEFT JOIN dbo.BoPhan b ON b.MaBoPhan=j.MaBoPhan
LEFT JOIN dbo.LoaiNghiPhep l ON l.MaLoaiNghi=p.LoaiNghiPhep
WHERE p.TuNgay<@DenNgay AND p.DenNgay>@TuNgay
    AND (@MaBoPhan IS NULL OR j.MaBoPhan=@MaBoPhan)
    AND (@MaNhanVien IS NULL OR p.MaNhanVien=@MaNhanVien)
ORDER BY j.MaBoPhan,p.TuNgay DESC,p.Id DESC;
