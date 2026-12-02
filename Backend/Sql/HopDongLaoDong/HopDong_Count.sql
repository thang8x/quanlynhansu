SELECT COUNT(*) FROM dbo.HopDongLaoDong H LEFT JOIN dbo.NhanVien N ON N.MaNhanVien = H.MaNhanVien WHERE (@Keyword IS NULL OR H.MaNhanVien LIKE N'%' + @Keyword + N'%'
 OR CONCAT(N.Ho, N' ', NULLIF(N.TenDem, N''), N' ', N.Ten) LIKE N'%' + @Keyword + N'%'
 OR H.SoHopDongLaoDong LIKE N'%' + @Keyword + N'%')
 AND (@MaNhanVien IS NULL OR H.MaNhanVien = @MaNhanVien)
 AND (@MaLoaiHopDong IS NULL OR H.MaLoaiHopDong = @MaLoaiHopDong)
 AND (@MaBoPhan IS NULL OR H.MaBoPhan = @MaBoPhan)
 AND (@MaChucVu IS NULL OR H.MaChucVu = @MaChucVu)
 AND (@TrangThai IS NULL OR H.TrangThaiHopDong = @TrangThai)
 AND (@TuNgay IS NULL OR H.NgayKyHopDong >= @TuNgay)
 AND (@DenNgay IS NULL OR H.NgayKyHopDong <= @DenNgay)

