SELECT c.Id, RTRIM(c.MaBoPhan) AS MaBoPhan, RTRIM(c.MaChucVu) AS MaChucVu,
       RTRIM(c.MaPhuCap) AS MaPhuCap, p.TenPhuCap,
       RTRIM(c.LoaiApDung) AS LoaiApDung, c.SoTien, c.TyLe,
       RTRIM(c.MucTinh) AS MucTinh, c.BatBuoc, c.IsActive,
       c.NgayHieuLuc, c.NgayHetHieuLuc, c.GhiChu,
       c.CreatedBy, c.CreatedAt, c.UpdatedBy, c.UpdatedAt
FROM dbo.CauHinhPhuCapChucVu c
LEFT JOIN dbo.DanhMucPhuCap p ON p.MaPhuCap = c.MaPhuCap
WHERE c.IsActive = 1
  AND RTRIM(c.MaBoPhan) = @MaBoPhan
  AND (c.NgayHetHieuLuc IS NULL OR c.NgayHetHieuLuc >= CAST(GETDATE() AS date))
ORDER BY c.MaChucVu, c.MaPhuCap;
