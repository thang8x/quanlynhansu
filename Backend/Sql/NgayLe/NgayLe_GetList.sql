SELECT Id,TenNgayLe,TuNgay,DenNgay,Nam,LoaiNgayLe,GhiChu,TrangThai,CreatedAt,CreatedBy,UpdatedAt,UpdatedBy FROM dbo.NgayLe
WHERE (@Nam IS NULL OR Nam=@Nam) AND (@LoaiNgayLe IS NULL OR LoaiNgayLe=@LoaiNgayLe)
  AND (@TrangThai IS NULL OR TrangThai=@TrangThai)
  AND (@Keyword IS NULL OR CHARINDEX(@Keyword,TenNgayLe)>0)
ORDER BY TuNgay DESC,Id DESC;
