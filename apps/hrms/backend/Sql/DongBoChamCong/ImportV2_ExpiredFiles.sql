SELECT TOP(50) j.Id,j.FilePath FROM dbo.ChamCongImportJob j
JOIN dbo.ChamCongImportJobMetadata m ON m.ImportJobId=j.Id
WHERE j.TrangThai IN('COMPLETED','CANCELLED','FAILED') AND m.FileDeletedAt IS NULL
AND j.CompletedAt<DATEADD(day,-@Days,SYSUTCDATETIME());
