-- Independent fixture transcribed from the user's HRMS DDL, not generated from the v2 migration.
CREATE TABLE dbo.ChamCongImportJob(
 Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY CLUSTERED,
 TenFile nvarchar(255) NOT NULL,
 FileHash char(64) NULL,
 FilePath nvarchar(1000) NOT NULL,
 TongDong bigint NOT NULL,
 HopLe bigint NOT NULL,
 TrungLap bigint NOT NULL,
 Loi bigint NOT NULL,
 DaImport bigint NOT NULL,
 TrangThai varchar(20) NOT NULL,
 CreatedAt datetime2(7) NOT NULL,
 CompletedAt datetime2(7) NULL,
 ErrorMessage nvarchar(2000) NULL
);
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT(0) FOR TongDong;
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT(0) FOR HopLe;
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT(0) FOR TrungLap;
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT(0) FOR Loi;
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT(0) FOR DaImport;
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT('UPLOADED') FOR TrangThai;
ALTER TABLE dbo.ChamCongImportJob ADD DEFAULT(SYSUTCDATETIME()) FOR CreatedAt;
CREATE TABLE dbo.ChamCongImportStaging(
 Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY CLUSTERED,
 ImportJobId bigint NOT NULL,
 SoDong bigint NOT NULL,
 MaNhanVien char(6) NULL,
 ThoiGianChamCong datetime2(0) NULL,
 MaMay varchar(30) NULL,
 DuLieuGoc nvarchar(1000) NULL,
 TrangThai tinyint NOT NULL,
 ThongBaoLoi nvarchar(500) NULL
);
ALTER TABLE dbo.ChamCongImportStaging ADD DEFAULT(0) FOR TrangThai;
