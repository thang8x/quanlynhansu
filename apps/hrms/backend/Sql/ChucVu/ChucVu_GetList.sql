SELECT RTRIM(MaChucVu) AS MaChucVu, RTRIM(MaBoPhan) AS MaBoPhan, TenChucVu, PhuCapChucVu, LuongCoBan, HeSoLuong
FROM dbo.ChucVu
WHERE (@MaBoPhan IS NULL OR MaBoPhan = @MaBoPhan)
  AND (@Keyword IS NULL
       OR MaChucVu LIKE N'%' + @Keyword + N'%'
       OR TenChucVu LIKE N'%' + @Keyword + N'%')
ORDER BY MaChucVu;
