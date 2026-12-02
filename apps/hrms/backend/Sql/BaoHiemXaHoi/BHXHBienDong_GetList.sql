SET NOCOUNT ON;

SELECT COUNT_BIG(*)
FROM dbo.BHXHBienDong AS BD
WHERE (@MaNV IS NULL OR BD.MaNV = @MaNV)
  AND (@ThangNam IS NULL OR BD.ThangNam = @ThangNam)
  AND (@MaLoaiBienDong IS NULL OR BD.MaLoaiBienDong = @MaLoaiBienDong)
  AND (@TrangThai IS NULL OR BD.TrangThai = @TrangThai);

;WITH BienDongPage AS
(
    SELECT BD.MaBienDong, BD.MaNV, BD.ThangNam, BD.LoaiBienDong,
        BD.MucLuongDongCu, BD.MucLuongDongMoi, BD.NgayApdung, BD.GhiChu,
        BD.MaDonViBHXH, BD.MaLoaiBienDong, BD.MaSoBHXH, BD.TuThang,
        BD.DenThang, BD.NgayPhatSinh, BD.NgayKeKhai, BD.LyDoBienDong,
        BD.MaQuyetDinh, BD.LuongChucDanh, BD.PhuCapTinhDong, BD.KhoanBoSungTinhDong,
        BD.TrangThai, BD.NguonPhatSinh, BD.MaThamChieuNguon, BD.NgayTao,
        BD.NguoiTao, BD.NgayCapNhat, BD.NguoiCapNhat
    FROM dbo.BHXHBienDong AS BD
    WHERE (@MaNV IS NULL OR BD.MaNV = @MaNV)
      AND (@ThangNam IS NULL OR BD.ThangNam = @ThangNam)
      AND (@MaLoaiBienDong IS NULL OR BD.MaLoaiBienDong = @MaLoaiBienDong)
      AND (@TrangThai IS NULL OR BD.TrangThai = @TrangThai)
    ORDER BY BD.TuThang DESC, BD.MaBienDong DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
)
SELECT P.MaBienDong, RTRIM(P.MaNV) AS MaNV, P.ThangNam, P.LoaiBienDong,
    P.MucLuongDongCu, P.MucLuongDongMoi, P.NgayApdung AS NgayApDung, P.GhiChu,
    P.MaDonViBHXH, P.MaLoaiBienDong, P.MaSoBHXH, P.TuThang,
    P.DenThang, P.NgayPhatSinh, P.NgayKeKhai, P.LyDoBienDong,
    P.MaQuyetDinh, P.LuongChucDanh, P.PhuCapTinhDong, P.KhoanBoSungTinhDong,
    P.TrangThai, P.NguonPhatSinh, P.MaThamChieuNguon, P.NgayTao,
    P.NguoiTao, P.NgayCapNhat, P.NguoiCapNhat,
    NULLIF(CONCAT_WS(N' ', NULLIF(RTRIM(NV.Ho), N''), NULLIF(RTRIM(NV.TenDem), N''),
        NULLIF(RTRIM(NV.Ten), N'')), N'') AS HoTen,
    NV.NgaySinh, NV.Email, NV.SoDienThoai, NV.NgayTuyenDung,
    RTRIM(CV.MaBoPhan) AS MaBoPhan, BP.TenBoPhan, RTRIM(CV.MaChucVu) AS MaChucVu, C.TenChucVu
FROM BienDongPage AS P
LEFT JOIN dbo.NhanVien AS NV ON NV.MaNhanVien = P.MaNV
OUTER APPLY
(
    SELECT TOP (1) NVCV.MaBoPhan, NVCV.MaChucVu
    FROM dbo.NhanVienCongViec AS NVCV
    WHERE NVCV.MaNhanVien = NV.MaNhanVien AND NVCV.IsActive = 1
    ORDER BY NVCV.MaBoPhan, NVCV.MaChucVu
) AS CV
LEFT JOIN dbo.BoPhan AS BP ON BP.MaBoPhan = CV.MaBoPhan
LEFT JOIN dbo.ChucVu AS C ON C.MaChucVu = CV.MaChucVu
ORDER BY P.TuThang DESC, P.MaBienDong DESC;
