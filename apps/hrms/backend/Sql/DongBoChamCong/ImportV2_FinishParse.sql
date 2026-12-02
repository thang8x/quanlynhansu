;WITH Ranked AS (
 SELECT s.Id,ROW_NUMBER() OVER(PARTITION BY s.MaMay,r.MaNguoiDungMay,s.ThoiGianChamCong,r.LoaiSuKien ORDER BY s.SoDong) AS Position
 FROM dbo.ChamCongImportStaging s
 JOIN dbo.ChamCongImportStagingMetadata r ON r.ImportJobId=s.ImportJobId AND r.SoDong=s.SoDong
 WHERE s.ImportJobId=@Id AND s.TrangThai=1
)
UPDATE s SET TrangThai=2 FROM dbo.ChamCongImportStaging s JOIN Ranked r ON r.Id=s.Id WHERE r.Position>1;
UPDATE s SET TrangThai=3
FROM dbo.ChamCongImportStaging s
JOIN dbo.ChamCongImportStagingMetadata r ON r.ImportJobId=s.ImportJobId AND r.SoDong=s.SoDong
WHERE s.ImportJobId=@Id AND s.TrangThai=1 AND EXISTS (
 SELECT 1 FROM dbo.DuLieuChamCongGoc p
 WHERE p.MaThietBi=TRY_CONVERT(int,s.MaMay) AND p.MaNguoiDungMay=r.MaNguoiDungMay
 AND p.ThoiGianQuet=s.ThoiGianChamCong AND p.LoaiSuKien=r.LoaiSuKien
);
