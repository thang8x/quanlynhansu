SELECT H.*, 
       -- Ưu tiên lấy tên từ bảng Nhân Viên, nếu NULL thì lấy từ bảng Tiếp Nhận Nhân Sự
       LTRIM(RTRIM(COALESCE(
           CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten),
           CONCAT(T.Ho, N' ', NULLIF(T.TenDem, N''), N' ', T.Ten)
       ))) AS TenNhanVien,
       L.TenGiaTri AS TenLoaiHopDong, 
       C.TenChucVu,
       DATEDIFF(DAY, CAST(GETDATE() AS date), H.NgayKetThuc) AS SoNgayConLai
FROM dbo.HopDongLaoDong H
LEFT JOIN dbo.NhanVien N ON N.MaNhanVien = H.MaNhanVien
-- LEFT JOIN bổ sung tới bảng tuyển dụng của bạn
LEFT JOIN dbo.TiepNhanNhanSu T ON T.MaNhanVien = H.MaNhanVien 
LEFT JOIN dbo.MasterCode L ON L.MaKey = H.MaLoaiHopDong
LEFT JOIN dbo.ChucVu C ON C.MaChucVu = H.MaChucVu
WHERE (@Keyword IS NULL OR H.MaNhanVien LIKE N'%' + @Keyword + N'%'
 -- Tìm kiếm theo Tên nhân viên từ 1 trong 2 bảng
 OR CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten) LIKE N'%' + @Keyword + N'%'
 OR CONCAT(T.Ho, N' ', NULLIF(T.TenDem, N''), N' ', T.Ten) LIKE N'%' + @Keyword + N'%'
 OR H.SoHopDongLaoDong LIKE N'%' + @Keyword + N'%')
 AND (@MaNhanVien IS NULL OR H.MaNhanVien = @MaNhanVien)
 AND (@MaLoaiHopDong IS NULL OR H.MaLoaiHopDong = @MaLoaiHopDong)
 AND (@MaBoPhan IS NULL OR H.MaBoPhan = @MaBoPhan)
 AND (@MaChucVu IS NULL OR H.MaChucVu = @MaChucVu)
 AND (@TrangThai IS NULL OR H.TrangThaiHopDong = @TrangThai)
 AND (@TuNgay IS NULL OR H.NgayKyHopDong >= @TuNgay)
 AND (@DenNgay IS NULL OR H.NgayKyHopDong <= @DenNgay)
ORDER BY 
    CASE WHEN @SortField = 'ngayKyHopDong' AND @SortDirection = 'ASC' THEN H.ngayKyHopDong END ASC, 
    CASE WHEN @SortField = 'ngayKyHopDong' AND @SortDirection = 'DESC' THEN H.ngayKyHopDong END DESC, 
    CASE WHEN @SortField = 'ngayBatDau' AND @SortDirection = 'ASC' THEN H.ngayBatDau END ASC, 
    CASE WHEN @SortField = 'ngayBatDau' AND @SortDirection = 'DESC' THEN H.ngayBatDau END DESC, 
    CASE WHEN @SortField = 'ngayKetThuc' AND @SortDirection = 'ASC' THEN H.ngayKetThuc END ASC, 
    CASE WHEN @SortField = 'ngayKetThuc' AND @SortDirection = 'DESC' THEN H.ngayKetThuc END DESC, 
    CASE WHEN @SortField = 'soHopDongLaoDong' AND @SortDirection = 'ASC' THEN H.soHopDongLaoDong END ASC, 
    CASE WHEN @SortField = 'soHopDongLaoDong' AND @SortDirection = 'DESC' THEN H.soHopDongLaoDong END DESC, 
    CASE WHEN @SortField = 'maNhanVien' AND @SortDirection = 'ASC' THEN H.maNhanVien END ASC, 
    CASE WHEN @SortField = 'maNhanVien' AND @SortDirection = 'DESC' THEN H.maNhanVien END DESC, 
    H.Id DESC 
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
