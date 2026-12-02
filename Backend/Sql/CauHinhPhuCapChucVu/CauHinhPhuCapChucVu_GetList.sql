SELECT c.Id, RTRIM(c.MaBoPhan) AS MaBoPhan, RTRIM(c.MaChucVu) AS MaChucVu,
       RTRIM(c.MaPhuCap) AS MaPhuCap, p.TenPhuCap,
       RTRIM(c.LoaiApDung) AS LoaiApDung, c.SoTien, c.TyLe,
       RTRIM(c.MucTinh) AS MucTinh, c.BatBuoc, c.IsActive,
       c.NgayHieuLuc, c.NgayHetHieuLuc, c.GhiChu,
       c.CreatedBy, c.CreatedAt, c.UpdatedBy, c.UpdatedAt
FROM dbo.CauHinhPhuCapChucVu c
LEFT JOIN dbo.DanhMucPhuCap p ON p.MaPhuCap = c.MaPhuCap
WHERE @Keyword IS NULL
   OR c.MaBoPhan LIKE N'%' + @Keyword + N'%'
   OR c.MaChucVu LIKE N'%' + @Keyword + N'%'
   OR c.MaPhuCap LIKE N'%' + @Keyword + N'%'
   OR p.TenPhuCap LIKE N'%' + @Keyword + N'%'
ORDER BY c.MaBoPhan, c.MaChucVu, c.MaPhuCap, c.NgayHieuLuc DESC;
