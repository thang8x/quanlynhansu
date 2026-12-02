SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @Previous varchar(20);
-- Serialize transitions with worker batches on the public job row.
SELECT @Previous=TrangThai FROM dbo.ChamCongImportJob WITH(UPDLOCK,HOLDLOCK) WHERE Id=@Id;
-- Read metadata only AFTER owning the job lock; a joined lock query can invert lock order.
IF @Previous IS NULL OR NOT EXISTS(
 SELECT 1 FROM dbo.ChamCongImportJobMetadata m
 WHERE m.ImportJobId=@Id AND m.CreatedBy COLLATE Latin1_General_100_BIN2=@Actor AND m.FileDeletedAt IS NULL AND
 ((@Next='IMPORTING' AND @Previous='READY') OR
  (@Next='CANCELLED' AND @Previous IN('UPLOADED','PROCESSING','READY')) OR
  (@Next='UPLOADED' AND @Previous='FAILED' AND m.ConfirmedAt IS NULL) OR
  (@Next='IMPORTING' AND @Previous='FAILED' AND m.ConfirmedAt IS NOT NULL))
)
BEGIN
 COMMIT; SELECT 0; RETURN;
END;
UPDATE dbo.ChamCongImportJob SET TrangThai=@Next,ErrorMessage=NULL,
 CompletedAt=CASE WHEN @Next IN('UPLOADED','IMPORTING') THEN NULL ELSE SYSUTCDATETIME() END
WHERE Id=@Id;
UPDATE dbo.ChamCongImportJobMetadata
SET UpdatedAt=SYSUTCDATETIME(),
 ConfirmedBy=CASE WHEN @Next='IMPORTING' THEN COALESCE(ConfirmedBy,@Actor) ELSE ConfirmedBy END,
 ConfirmedAt=CASE WHEN @Next='IMPORTING' THEN COALESCE(ConfirmedAt,SYSUTCDATETIME()) ELSE ConfirmedAt END,
 RawSource=CASE WHEN @Next='UPLOADED' OR (@Next='IMPORTING' AND @Previous='READY') THEN @Source ELSE RawSource END,
 SourceEvent=CASE WHEN @Next='UPLOADED' OR (@Next='IMPORTING' AND @Previous='READY') THEN @SourceEvent ELSE SourceEvent END,
 AttemptCount=0,NextAttemptAt=SYSUTCDATETIME()
WHERE ImportJobId=@Id;
COMMIT;
SELECT 1;
