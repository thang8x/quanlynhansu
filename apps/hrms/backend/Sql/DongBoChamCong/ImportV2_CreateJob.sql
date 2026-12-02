SET NOCOUNT ON;
-- The caller creates the public job and private metadata in one transaction.
IF @@TRANCOUNT=0 THROW 50001,'Import creation requires a transaction.',1;
INSERT dbo.ChamCongImportJob(TenFile,FilePath,FileHash)
VALUES(@Name,@Key,@Hash);
DECLARE @Id bigint=CONVERT(bigint,SCOPE_IDENTITY());
INSERT dbo.ChamCongImportJobMetadata(ImportJobId,FileSize,CreatedBy,ParserId,RawSource,SourceEvent,CorrelationId)
VALUES(@Id,@Size,@Actor,@Parser,@Source,@SourceEvent,@Correlation);
SELECT @Id;
