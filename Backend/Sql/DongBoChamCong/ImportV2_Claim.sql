SET NOCOUNT ON;
UPDATE j WITH(UPDLOCK)
SET TrangThai=CASE WHEN j.TrangThai='UPLOADED' THEN 'PROCESSING' ELSE j.TrangThai END
FROM dbo.ChamCongImportJob j JOIN dbo.ChamCongImportJobMetadata m ON m.ImportJobId=j.Id
WHERE j.Id=@Id AND j.TrangThai IN('UPLOADED','PROCESSING','IMPORTING') AND m.NextAttemptAt<=SYSUTCDATETIME();
IF @@ROWCOUNT>0
SELECT j.Id,j.TrangThai,j.FilePath,m.CreatedBy,m.ParserId,m.AttemptCount,m.LastProcessedLine,m.RawSource,m.SourceEvent
FROM dbo.ChamCongImportJob j JOIN dbo.ChamCongImportJobMetadata m ON m.ImportJobId=j.Id WHERE j.Id=@Id;
