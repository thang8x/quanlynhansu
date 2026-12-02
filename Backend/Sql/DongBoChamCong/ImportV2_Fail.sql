UPDATE dbo.ChamCongImportJob
SET ErrorMessage=@Error,TrangThai=CASE WHEN @Retry=1 THEN TrangThai ELSE 'FAILED' END,
 CompletedAt=CASE WHEN @Retry=1 THEN NULL ELSE SYSUTCDATETIME() END WHERE Id=@Id;
UPDATE dbo.ChamCongImportJobMetadata SET AttemptCount=AttemptCount+1,UpdatedAt=SYSUTCDATETIME(),
 NextAttemptAt=DATEADD(second,@Delay,SYSUTCDATETIME()) WHERE ImportJobId=@Id;
