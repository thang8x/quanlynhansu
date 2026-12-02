-- Filter selects matching employees/contracts, never truncates their full history or counts.
SELECT H.* INTO #ContractMatches
FROM #ContractBrowse H
WHERE (@ChiSapHetHan = 0 OR (H.DangHieuLuc = 1 AND H.NgayKetThuc BETWEEN @Today AND DATEADD(DAY, 30, @Today)))
  AND (@Keyword IS NULL OR H.MaNhanVien LIKE N'%' + @Keyword + N'%'
    OR H.TenNhanVien LIKE N'%' + @Keyword + N'%' OR H.SoHopDongLaoDong LIKE N'%' + @Keyword + N'%')
  AND (@MaNhanVien IS NULL OR H.MaNhanVien = @MaNhanVien)
  AND (@MaLoaiHopDong IS NULL OR H.MaLoaiHopDong = @MaLoaiHopDong)
  AND (@MaBoPhan IS NULL OR H.MaBoPhan = @MaBoPhan)
  AND (@MaChucVu IS NULL OR H.MaChucVu = @MaChucVu)
  AND (@TrangThai IS NULL OR H.TrangThaiHopDong = @TrangThai)
  AND (@TuNgay IS NULL OR H.NgayKyHopDong >= @TuNgay)
  AND (@DenNgay IS NULL OR H.NgayKyHopDong <= @DenNgay)
  AND (@NgayBatDauTu IS NULL OR H.NgayBatDau >= @NgayBatDauTu)
  AND (@NgayBatDauDen IS NULL OR H.NgayBatDau <= @NgayBatDauDen)
  AND (@NgayKetThucTu IS NULL OR H.NgayKetThuc >= @NgayKetThucTu)
  AND (@NgayKetThucDen IS NULL OR H.NgayKetThuc <= @NgayKetThucDen);

