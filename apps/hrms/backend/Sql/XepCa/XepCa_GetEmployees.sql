SELECT nv.MaNhanVien, LTRIM(RTRIM(CONCAT(nv.Ho,N' ',NULLIF(nv.TenDem,N''),N' ',nv.Ten))) HoTen,
 j.MaBoPhan, bp.TenBoPhan, j.MaChucVu, cv.TenChucVu, CONVERT(bit,1) IsActive
FROM dbo.NhanVien nv
JOIN dbo.NhanVienCongViec j ON j.MaNhanVien = nv.MaNhanVien AND j.IsActive = 1
LEFT JOIN dbo.BoPhan bp ON bp.MaBoPhan = j.MaBoPhan
LEFT JOIN dbo.ChucVu cv ON cv.MaChucVu = j.MaChucVu
WHERE nv.TrangThaiNhanVien = @ActiveStatus
  AND (nv.NgayNghiViec IS NULL OR nv.NgayNghiViec > CONVERT(date,GETDATE()))
  AND (@MaBoPhan IS NULL OR j.MaBoPhan = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR nv.MaNhanVien = @MaNhanVien)
  AND (@Keyword IS NULL OR nv.MaNhanVien LIKE N'%' + @Keyword + N'%' OR CONCAT(nv.Ho,N' ',nv.TenDem,N' ',nv.Ten) LIKE N'%' + @Keyword + N'%')
  -- Work type is a shift attribute, not an employee attribute in the current schema.
  AND (@LoaiHinhLamViec IS NULL OR EXISTS (SELECT 1 FROM dbo.CaLamViec c WHERE c.IsActive = 1
      AND c.LoaiHinhLamViec = @LoaiHinhLamViec AND (c.MaBoPhan IS NULL OR c.MaBoPhan = j.MaBoPhan)))
ORDER BY j.MaBoPhan,nv.MaNhanVien OPTION (RECOMPILE);
