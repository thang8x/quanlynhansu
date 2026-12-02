SELECT COUNT_BIG(*) Total,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=1 THEN 1 ELSE 0 END)),0) Valid,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=2 THEN 1 ELSE 0 END)),0) DuplicateFile,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=3 THEN 1 ELSE 0 END)),0) Existing,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=4 THEN 1 ELSE 0 END)),0) Invalid,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=5 THEN 1 ELSE 0 END)),0) Imported
INTO #ImportV2Counters FROM dbo.ChamCongImportStaging WHERE ImportJobId=@Id;
UPDATE j SET TongDong=c.Total,HopLe=c.Valid,TrungLap=c.DuplicateFile+c.Existing,Loi=c.Invalid,DaImport=c.Imported
FROM dbo.ChamCongImportJob j CROSS JOIN #ImportV2Counters c WHERE j.Id=@Id AND j.TrangThai='PROCESSING';
IF @@ROWCOUNT=0
BEGIN
 DROP TABLE #ImportV2Counters;
 SELECT 0; RETURN;
END;
UPDATE m SET TrungTrongFile=c.DuplicateFile,DaTonTai=c.Existing,UpdatedAt=SYSUTCDATETIME()
FROM dbo.ChamCongImportJobMetadata m CROSS JOIN #ImportV2Counters c WHERE m.ImportJobId=@Id;
DROP TABLE #ImportV2Counters;
SELECT 1;
