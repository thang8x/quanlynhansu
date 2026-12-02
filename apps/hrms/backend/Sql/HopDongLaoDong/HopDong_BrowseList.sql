SELECT COUNT(*) AS TotalRecords FROM #ContractMatches;
SELECT H.* FROM #ContractMatches H
ORDER BY
    CASE WHEN @SortField = 'ngayKyHopDong' AND @SortDirection = 'ASC' THEN H.NgayKyHopDong END ASC,
    CASE WHEN @SortField = 'ngayKyHopDong' AND @SortDirection = 'DESC' THEN H.NgayKyHopDong END DESC,
    CASE WHEN @SortField = 'ngayBatDau' AND @SortDirection = 'ASC' THEN H.NgayBatDau END ASC,
    CASE WHEN @SortField = 'ngayBatDau' AND @SortDirection = 'DESC' THEN H.NgayBatDau END DESC,
    CASE WHEN @SortField = 'ngayKetThuc' AND @SortDirection = 'ASC' THEN H.NgayKetThuc END ASC,
    CASE WHEN @SortField = 'ngayKetThuc' AND @SortDirection = 'DESC' THEN H.NgayKetThuc END DESC,
    CASE WHEN @SortField = 'soHopDongLaoDong' AND @SortDirection = 'ASC' THEN H.SoHopDongLaoDong END ASC,
    CASE WHEN @SortField = 'soHopDongLaoDong' AND @SortDirection = 'DESC' THEN H.SoHopDongLaoDong END DESC,
    CASE WHEN @SortField = 'maNhanVien' AND @SortDirection = 'ASC' THEN H.MaNhanVien END ASC,
    CASE WHEN @SortField = 'maNhanVien' AND @SortDirection = 'DESC' THEN H.MaNhanVien END DESC,
    CASE WHEN @SortField = 'tenNhanVien' AND @SortDirection = 'ASC' THEN H.TenNhanVien END ASC,
    CASE WHEN @SortField = 'tenNhanVien' AND @SortDirection = 'DESC' THEN H.TenNhanVien END DESC,
    CASE WHEN @SortField = 'tenBoPhan' AND @SortDirection = 'ASC' THEN H.TenBoPhan END ASC,
    CASE WHEN @SortField = 'tenBoPhan' AND @SortDirection = 'DESC' THEN H.TenBoPhan END DESC,
    CASE WHEN @SortField = 'tenChucVu' AND @SortDirection = 'ASC' THEN H.TenChucVu END ASC,
    CASE WHEN @SortField = 'tenChucVu' AND @SortDirection = 'DESC' THEN H.TenChucVu END DESC,
    H.NgayKyHopDong DESC, H.Id DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
