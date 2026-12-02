SELECT TOP(32) j.Id FROM dbo.ChamCongImportJob j
JOIN dbo.ChamCongImportJobMetadata m ON m.ImportJobId=j.Id
WHERE j.TrangThai IN('UPLOADED','PROCESSING','IMPORTING') AND m.NextAttemptAt<=SYSUTCDATETIME()
ORDER BY m.NextAttemptAt,j.Id;
