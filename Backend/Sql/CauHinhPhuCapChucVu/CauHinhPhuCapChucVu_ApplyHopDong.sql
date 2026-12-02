;WITH Candidates AS
(
    SELECT c.*,
           CASE
               WHEN RTRIM(c.MaBoPhan) = @MaBoPhan AND RTRIM(c.MaChucVu) = @MaChucVu THEN 1
               WHEN RTRIM(c.MaBoPhan) = @MaBoPhan AND RTRIM(c.MaChucVu) = '00000' THEN 2
               WHEN RTRIM(c.MaBoPhan) = '00' AND RTRIM(c.MaChucVu) = @MaChucVu THEN 3
               WHEN RTRIM(c.MaBoPhan) = '00' AND RTRIM(c.MaChucVu) = '00000' THEN 4
               ELSE 0
           END AS UuTien
    FROM dbo.CauHinhPhuCapChucVu c
    WHERE c.IsActive = 1
      AND c.BatBuoc = 1
      AND c.NgayHieuLuc <= @NgayApDung
      AND (c.NgayHetHieuLuc IS NULL OR c.NgayHetHieuLuc >= @NgayApDung)
),
Ranked AS
(
    SELECT c.*,
           ROW_NUMBER() OVER (
               PARTITION BY c.MaPhuCap
               ORDER BY c.UuTien ASC, c.NgayHieuLuc DESC, c.Id DESC
           ) AS Rn
    FROM Candidates c
    WHERE c.UuTien > 0
)
SELECT c.Id, RTRIM(c.MaBoPhan) AS MaBoPhan, RTRIM(c.MaChucVu) AS MaChucVu,
       RTRIM(c.MaPhuCap) AS MaPhuCap, p.TenPhuCap,
       RTRIM(c.LoaiApDung) AS LoaiApDung, c.SoTien, c.TyLe,
       RTRIM(c.MucTinh) AS MucTinh, c.BatBuoc, c.IsActive,
       c.NgayHieuLuc, c.NgayHetHieuLuc, c.GhiChu,
       c.CreatedBy, c.CreatedAt, c.UpdatedBy, c.UpdatedAt
FROM Ranked c
LEFT JOIN dbo.DanhMucPhuCap p ON p.MaPhuCap = c.MaPhuCap
WHERE c.Rn = 1
ORDER BY c.MaPhuCap;
