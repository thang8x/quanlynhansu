SELECT A.MaNhanVien, LastContract.TenNhanVien,
       COALESCE(Job.MaBoPhan, CurrentContract.MaBoPhan, LastContract.MaBoPhan) AS MaBoPhan,
       COALESCE(B.TenBoPhan, CurrentContract.TenBoPhan, LastContract.TenBoPhan) AS TenBoPhan,
       COALESCE(Job.MaChucVu, CurrentContract.MaChucVu, LastContract.MaChucVu) AS MaChucVu,
       COALESCE(C.TenChucVu, CurrentContract.TenChucVu, LastContract.TenChucVu) AS TenChucVu,
       A.SoLuongHopDong, A.SoHopDongHieuLuc,
       CurrentContract.Id AS HopDongHienTaiId, CurrentContract.SoHopDongLaoDong AS SoHopDongHienTai,
       CurrentContract.TenLoaiHopDong AS TenLoaiHopDongHienTai,
       CurrentContract.NgayBatDau, CurrentContract.NgayKetThuc, CurrentContract.TrangThaiHopDong
INTO #EmployeeContracts
FROM (
    SELECT H.MaNhanVien, COUNT(*) AS SoLuongHopDong, SUM(H.DangHieuLuc) AS SoHopDongHieuLuc
    FROM #ContractBrowse H
    WHERE EXISTS (SELECT 1 FROM #ContractMatches F WHERE F.MaNhanVien = H.MaNhanVien)
    GROUP BY H.MaNhanVien
) A
OUTER APPLY (SELECT TOP (1) H.* FROM #ContractBrowse H
    WHERE H.MaNhanVien = A.MaNhanVien AND H.DangHieuLuc = 1
    ORDER BY H.NgayBatDau DESC, H.NgayKyHopDong DESC, H.Id DESC) CurrentContract
OUTER APPLY (SELECT TOP (1) H.* FROM #ContractBrowse H WHERE H.MaNhanVien = A.MaNhanVien
    ORDER BY H.NgayBatDau DESC, H.NgayKyHopDong DESC, H.Id DESC) LastContract
OUTER APPLY (SELECT TOP (1) J.MaBoPhan, J.MaChucVu FROM dbo.NhanVienCongViec J
    WHERE J.MaNhanVien = A.MaNhanVien AND J.IsActive = 1 AND J.NgayBoNhiem <= @Today
      AND (J.NgayKetThuc IS NULL OR J.NgayKetThuc >= @Today)
    ORDER BY J.NgayBoNhiem DESC, J.Id DESC) Job
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan = Job.MaBoPhan
LEFT JOIN dbo.ChucVu C ON C.MaChucVu = Job.MaChucVu;
SELECT COUNT(*) AS TotalRecords FROM #EmployeeContracts;
SELECT E.* FROM #EmployeeContracts E
ORDER BY
    CASE WHEN @SortField = 'maNhanVien' AND @SortDirection = 'ASC' THEN E.MaNhanVien END ASC,
    CASE WHEN @SortField = 'maNhanVien' AND @SortDirection = 'DESC' THEN E.MaNhanVien END DESC,
    CASE WHEN @SortField = 'tenNhanVien' AND @SortDirection = 'ASC' THEN E.TenNhanVien END ASC,
    CASE WHEN @SortField = 'tenNhanVien' AND @SortDirection = 'DESC' THEN E.TenNhanVien END DESC,
    CASE WHEN @SortField = 'tenBoPhan' AND @SortDirection = 'ASC' THEN E.TenBoPhan END ASC,
    CASE WHEN @SortField = 'tenBoPhan' AND @SortDirection = 'DESC' THEN E.TenBoPhan END DESC,
    CASE WHEN @SortField = 'tenChucVu' AND @SortDirection = 'ASC' THEN E.TenChucVu END ASC,
    CASE WHEN @SortField = 'tenChucVu' AND @SortDirection = 'DESC' THEN E.TenChucVu END DESC,
    CASE WHEN @SortField = 'soLuongHopDong' AND @SortDirection = 'ASC' THEN E.SoLuongHopDong END ASC,
    CASE WHEN @SortField = 'soLuongHopDong' AND @SortDirection = 'DESC' THEN E.SoLuongHopDong END DESC,
    CASE WHEN @SortField = 'ngayBatDau' AND @SortDirection = 'ASC' THEN E.NgayBatDau END ASC,
    CASE WHEN @SortField = 'ngayBatDau' AND @SortDirection = 'DESC' THEN E.NgayBatDau END DESC,
    CASE WHEN @SortField = 'ngayKetThuc' AND @SortDirection = 'ASC' THEN E.NgayKetThuc END ASC,
    CASE WHEN @SortField = 'ngayKetThuc' AND @SortDirection = 'DESC' THEN E.NgayKetThuc END DESC,
    E.MaNhanVien ASC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
