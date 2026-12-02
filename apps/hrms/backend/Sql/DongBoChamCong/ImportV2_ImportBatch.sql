SET NOCOUNT ON;
DROP TABLE IF EXISTS #ImportV2Batch;
SELECT TOP(@Take) s.*,r.MaNguoiDungMay,r.LoaiSuKien INTO #ImportV2Batch
FROM dbo.ChamCongImportStaging s
JOIN dbo.ChamCongImportStagingMetadata r ON r.ImportJobId=s.ImportJobId AND r.SoDong=s.SoDong
WHERE s.ImportJobId=@Id AND s.TrangThai=1 ORDER BY s.Id;
DECLARE @Count int=@@ROWCOUNT;
IF @Count=0
BEGIN
 UPDATE dbo.ChamCongImportJob SET TrangThai='COMPLETED',CompletedAt=SYSUTCDATETIME(),ErrorMessage=NULL WHERE Id=@Id;
 UPDATE dbo.ChamCongImportJobMetadata SET UpdatedAt=SYSUTCDATETIME() WHERE ImportJobId=@Id;
 SELECT 0; RETURN;
END;
UPDATE s SET TrangThai=4,ThongBaoLoi='ATTENDANCE_IMPORT_EMPLOYEE_MAPPING_REQUIRED'
FROM dbo.ChamCongImportStaging s JOIN #ImportV2Batch b ON b.Id=s.Id
OUTER APPLY (
 SELECT COUNT(DISTINCT TRIM(n.MaNhanVien)) N,MIN(TRIM(n.MaNhanVien)) Employee
 FROM dbo.NhanVienMaChamCong n WITH(HOLDLOCK)
 WHERE n.MaThietBi=TRY_CONVERT(int,b.MaMay) AND n.MaNguoiDungMay=b.MaNguoiDungMay
 AND n.TuNgay<=CAST(b.ThoiGianChamCong AS date) AND (n.DenNgay IS NULL OR n.DenNgay>=CAST(b.ThoiGianChamCong AS date))
) m WHERE m.N<>1 OR m.Employee IS NULL OR m.Employee<>s.MaNhanVien;
-- Same lock protocol as the existing raw writer; all outcomes commit together per batch.
DECLARE @LockId bigint;
SELECT TOP(1) @LockId=Id FROM dbo.DuLieuChamCongGoc WITH(TABLOCKX,HOLDLOCK);
UPDATE s SET TrangThai=3
FROM dbo.ChamCongImportStaging s JOIN #ImportV2Batch b ON b.Id=s.Id
WHERE s.TrangThai=1 AND EXISTS (
 SELECT 1 FROM dbo.DuLieuChamCongGoc p
 WHERE p.MaThietBi=TRY_CONVERT(int,b.MaMay) AND p.MaNguoiDungMay=b.MaNguoiDungMay
 AND p.ThoiGianQuet=b.ThoiGianChamCong AND p.LoaiSuKien=b.LoaiSuKien
);
INSERT dbo.DuLieuChamCongGoc
 (ThoiGianQuet,MaThietBi,MaNguoiDungMay,MaNhanVien,Nguon,LoaiSuKien,
 MaSuKienNguon,MaYeuCauBoSung,LyDo,CreatedBy,CreatedAt,DotDongBoId)
SELECT s.ThoiGianChamCong,TRY_CONVERT(int,s.MaMay),b.MaNguoiDungMay,s.MaNhanVien,@Source,b.LoaiSuKien,
 @SourceEvent,'','',@Actor,SYSUTCDATETIME(),NULL
FROM dbo.ChamCongImportStaging s JOIN #ImportV2Batch b ON b.Id=s.Id WHERE s.TrangThai=1;
UPDATE s SET TrangThai=5 FROM dbo.ChamCongImportStaging s JOIN #ImportV2Batch b ON b.Id=s.Id WHERE s.TrangThai=1;
UPDATE r SET ImportedAt=SYSUTCDATETIME()
FROM dbo.ChamCongImportStagingMetadata r
JOIN dbo.ChamCongImportStaging s ON s.ImportJobId=r.ImportJobId AND s.SoDong=r.SoDong
JOIN #ImportV2Batch b ON b.Id=s.Id WHERE s.TrangThai=5;
SELECT SUM(CONVERT(bigint,CASE WHEN s.TrangThai=4 THEN 1 ELSE 0 END)) Invalid,
 SUM(CONVERT(bigint,CASE WHEN s.TrangThai=3 THEN 1 ELSE 0 END)) Existing,
 SUM(CONVERT(bigint,CASE WHEN s.TrangThai=5 THEN 1 ELSE 0 END)) Imported
INTO #ImportV2Delta FROM dbo.ChamCongImportStaging s JOIN #ImportV2Batch b ON b.Id=s.Id;
UPDATE j SET HopLe=HopLe-@Count,Loi=Loi+c.Invalid,TrungLap=TrungLap+c.Existing,DaImport=DaImport+c.Imported
FROM dbo.ChamCongImportJob j CROSS JOIN #ImportV2Delta c WHERE j.Id=@Id;
UPDATE m SET DaTonTai=DaTonTai+c.Existing,UpdatedAt=SYSUTCDATETIME()
FROM dbo.ChamCongImportJobMetadata m CROSS JOIN #ImportV2Delta c WHERE m.ImportJobId=@Id;
DROP TABLE #ImportV2Delta;
SELECT @Count;
