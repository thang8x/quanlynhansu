-- Review/apply manually. Preserves existing job/staging data and columns. No raw/partition changes.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
-- Base tables match the DDL supplied on 2026-10-22. Never rename or add base columns here.
IF OBJECT_ID('dbo.ChamCongImportJob','U') IS NULL
BEGIN
 CREATE TABLE dbo.ChamCongImportJob(
  Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
  TenFile nvarchar(255) NOT NULL,FileHash char(64) NULL,FilePath nvarchar(1000) NOT NULL,
  TongDong bigint NOT NULL DEFAULT 0,HopLe bigint NOT NULL DEFAULT 0,TrungLap bigint NOT NULL DEFAULT 0,
  Loi bigint NOT NULL DEFAULT 0,DaImport bigint NOT NULL DEFAULT 0,TrangThai varchar(20) NOT NULL DEFAULT 'UPLOADED',
  CreatedAt datetime2(7) NOT NULL DEFAULT SYSUTCDATETIME(),CompletedAt datetime2(7) NULL,ErrorMessage nvarchar(2000) NULL
 );
END;
IF OBJECT_ID('dbo.ChamCongImportStaging','U') IS NULL
BEGIN
 CREATE TABLE dbo.ChamCongImportStaging(
  Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,ImportJobId bigint NOT NULL,SoDong bigint NOT NULL,
  MaNhanVien char(6) NULL,ThoiGianChamCong datetime2(0) NULL,MaMay varchar(30) NULL,
  DuLieuGoc nvarchar(1000) NULL,TrangThai tinyint NOT NULL DEFAULT 0,ThongBaoLoi nvarchar(500) NULL
 );
END;
IF EXISTS(SELECT 1 FROM (VALUES
 ('ChamCongImportJob','Id'),
 ('ChamCongImportJob','TenFile'),
 ('ChamCongImportJob','FileHash'),
 ('ChamCongImportJob','FilePath'),
 ('ChamCongImportJob','TongDong'),
 ('ChamCongImportJob','HopLe'),
 ('ChamCongImportJob','TrungLap'),
 ('ChamCongImportJob','Loi'),
 ('ChamCongImportJob','DaImport'),
 ('ChamCongImportJob','TrangThai'),
 ('ChamCongImportJob','CreatedAt'),
 ('ChamCongImportJob','CompletedAt'),
 ('ChamCongImportJob','ErrorMessage'),
 ('ChamCongImportStaging','Id'),
 ('ChamCongImportStaging','ImportJobId'),
 ('ChamCongImportStaging','SoDong'),
 ('ChamCongImportStaging','MaNhanVien'),
 ('ChamCongImportStaging','ThoiGianChamCong'),
 ('ChamCongImportStaging','MaMay'),
 ('ChamCongImportStaging','DuLieuGoc'),
 ('ChamCongImportStaging','TrangThai'),
 ('ChamCongImportStaging','ThongBaoLoi')
) required(TableName,ColumnName) WHERE COL_LENGTH('dbo.'+required.TableName,required.ColumnName) IS NULL)
 THROW 50001,'Base tables do not match supplied HRMS DDL; stop and inspect. No columns were renamed or dropped.',1;
-- Explicit additions required by ownership, checkpoints, retry and source snapshots.
-- Historical jobs have no owner evidence; do not auto-assign them or queue them.
IF OBJECT_ID('dbo.ChamCongImportJobMetadata','U') IS NULL
BEGIN
 CREATE TABLE dbo.ChamCongImportJobMetadata(
  ImportJobId bigint NOT NULL CONSTRAINT PK_ChamCongImportJobMetadata PRIMARY KEY,
  FileSize bigint NOT NULL,CreatedBy nvarchar(100) NOT NULL,ParserId nvarchar(100) NOT NULL,
  RawSource varchar(30) NOT NULL,SourceEvent varchar(100) NOT NULL,CorrelationId nvarchar(100) NULL,
  LastProcessedLine bigint NOT NULL DEFAULT 0,TrungTrongFile bigint NOT NULL DEFAULT 0,DaTonTai bigint NOT NULL DEFAULT 0,
  UpdatedAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME(),ConfirmedBy nvarchar(100) NULL,ConfirmedAt datetime2(3) NULL,
  AttemptCount int NOT NULL DEFAULT 0,NextAttemptAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME(),FileDeletedAt datetime2(3) NULL
 );
END;
IF OBJECT_ID('dbo.ChamCongImportStagingMetadata','U') IS NULL
BEGIN
 CREATE TABLE dbo.ChamCongImportStagingMetadata(
  ImportJobId bigint NOT NULL,SoDong bigint NOT NULL,MaNguoiDungMay varchar(6) NULL,LoaiSuKien char(1) NULL,ImportedAt datetime2(3) NULL,
  CONSTRAINT PK_ChamCongImportStagingMetadata PRIMARY KEY(ImportJobId,SoDong)
 );
END;
IF EXISTS(SELECT 1 FROM dbo.ChamCongImportStaging GROUP BY ImportJobId,SoDong HAVING COUNT_BIG(*)>1)
 THROW 50001,'Existing staging has duplicate job/line pairs. Migration stopped without deleting rows; review duplicates manually.',1;
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.ChamCongImportStaging') AND name='UX_ImportStaging_JobLine')
 CREATE UNIQUE INDEX UX_ImportStaging_JobLine ON dbo.ChamCongImportStaging(ImportJobId,SoDong);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.ChamCongImportStaging') AND name='IX_ImportStaging_JobStatusId')
 CREATE INDEX IX_ImportStaging_JobStatusId ON dbo.ChamCongImportStaging(ImportJobId,TrangThai,Id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.ChamCongImportJobMetadata') AND name='IX_ImportMetadata_Queue')
 CREATE INDEX IX_ImportMetadata_Queue ON dbo.ChamCongImportJobMetadata(NextAttemptAt,ImportJobId);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.ChamCongImportJobMetadata') AND name='IX_ImportMetadata_Owner')
 CREATE INDEX IX_ImportMetadata_Owner ON dbo.ChamCongImportJobMetadata(CreatedBy,ImportJobId);
COMMIT;
