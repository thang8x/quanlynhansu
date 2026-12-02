SELECT COUNT_BIG(*) Total,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=1 THEN 1 ELSE 0 END)),0) Valid,
 COALESCE(SUM(CONVERT(bigint,CASE WHEN TrangThai=4 THEN 1 ELSE 0 END)),0) Invalid
INTO #ImportV2Progress FROM dbo.ChamCongImportStaging WHERE ImportJobId=@Id AND SoDong>@Previous;
UPDATE j SET TongDong=TongDong+c.Total,HopLe=HopLe+c.Valid,Loi=Loi+c.Invalid
FROM dbo.ChamCongImportJob j CROSS JOIN #ImportV2Progress c WHERE j.Id=@Id AND j.TrangThai='PROCESSING';
IF @@ROWCOUNT=0
BEGIN
 DROP TABLE #ImportV2Progress;
 SELECT 0; RETURN;
END;
UPDATE dbo.ChamCongImportJobMetadata SET LastProcessedLine=@Last,UpdatedAt=SYSUTCDATETIME() WHERE ImportJobId=@Id;
DROP TABLE #ImportV2Progress;
SELECT 1;
