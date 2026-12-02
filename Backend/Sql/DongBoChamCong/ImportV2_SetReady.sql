UPDATE dbo.ChamCongImportJob SET TrangThai='READY',ErrorMessage=NULL WHERE Id=@Id AND TrangThai='PROCESSING';
UPDATE dbo.ChamCongImportJobMetadata SET AttemptCount=0,UpdatedAt=SYSUTCDATETIME() WHERE ImportJobId=@Id;
