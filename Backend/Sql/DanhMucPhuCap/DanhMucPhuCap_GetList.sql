SELECT RTRIM(MaPhuCap) AS MaPhuCap, TenPhuCap, RTRIM(LoaiTinh) AS LoaiTinh, DonViThoiGian
FROM dbo.DanhMucPhuCap
WHERE @Keyword IS NULL
   OR MaPhuCap LIKE N'%' + @Keyword + N'%'
   OR TenPhuCap LIKE N'%' + @Keyword + N'%'
ORDER BY MaPhuCap;
