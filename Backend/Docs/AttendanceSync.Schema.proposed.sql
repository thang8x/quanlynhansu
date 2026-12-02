-- HISTORICAL PROPOSAL: its staging columns do not match the HRMS DDL supplied on 2026-10-22.
-- Do not use this proposal to migrate attendance import. See AttendanceImportV2.Migration.sql and ATTENDANCE_IMPORT_SCHEMA_FIX.md.
-- REVIEW ONLY. Inspect existing sys.columns/sys.indexes first; apply only missing objects/columns.
-- This file is NOT executed by the application. Do not recreate an existing table.
-- Raw table contract: Nguon char(1), MaSuKienNguon char(5), MaYeuCauBoSung char(5), LyDo nvarchar(500), DotDongBoId bigint NULL.
-- Verify these columns against the supplied actual DDL; do not recreate raw partitions.
-- Existing DuLieuChamCongGoc, ThietBiChamCong, NhanVienMaChamCong and partition scheme are not altered here.
CREATE TABLE dbo.DotDongBoChamCong (
 Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,
 MaThietBi int NULL,PhuongThuc varchar(10) NOT NULL,NguonDuLieu varchar(10) NOT NULL,
 TenFile nvarchar(260) NULL,FileHashSHA256 char(64) NULL,FileSizeBytes bigint NULL,
 BatDauDuLieu datetime2(0) NULL,KetThucDuLieu datetime2(0) NULL,
 BatDauDongBo datetime2(0) NOT NULL,KetThucDongBo datetime2(0) NULL,
 TongBanGhi int NOT NULL DEFAULT 0,SoBanGhiMoi int NOT NULL DEFAULT 0,
 SoBanGhiTrung int NOT NULL DEFAULT 0,SoBanGhiLoi int NOT NULL DEFAULT 0,
 SoBanGhiChuaMapping int NOT NULL DEFAULT 0,SoLogDenMuon int NOT NULL DEFAULT 0,
 TrangThai varchar(20) NOT NULL,ThongBao nvarchar(1000) NULL,CreatedBy nvarchar(50) NULL,
 ProfileJson nvarchar(max) NOT NULL,RetryOfDotDongBoId bigint NULL
);
CREATE INDEX IX_DotDongBo_TrangThai_BatDau ON dbo.DotDongBoChamCong(TrangThai,BatDauDongBo DESC);
CREATE TABLE dbo.LoiDongBoChamCong (
 Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,DotDongBoId bigint NOT NULL,
 SoDongExcel int NULL,MaThietBi int NULL,
 MaNguoiDungMay char(6) NULL,ThoiGianQuetRaw nvarchar(100) NULL,
 MaLoi varchar(50) NOT NULL,NoiDungLoi nvarchar(1000) NOT NULL,RawData nvarchar(max) NULL,
 TrangThai varchar(20) NOT NULL,SoLanThuLai int NOT NULL DEFAULT 0,
 XuLyBoi nvarchar(50) NULL,XuLyLuc datetime2(0) NULL,GhiChuXuLy nvarchar(1000) NULL,CreatedAt datetime2(0) NOT NULL
);
CREATE INDEX IX_LoiDongBo_Dot_TrangThai ON dbo.LoiDongBoChamCong(DotDongBoId,TrangThai);
CREATE TABLE dbo.ChamCongImportStaging (
 DotDongBoId bigint NOT NULL,RowNumber int NOT NULL,RawData nvarchar(max) NOT NULL,
 ValidationStatus varchar(20) NOT NULL DEFAULT 'PENDING',IsUnmapped bit NOT NULL DEFAULT 0,
 CONSTRAINT PK_ChamCongImportStaging PRIMARY KEY(DotDongBoId,RowNumber)
);
-- Non-partitioned key table: uniqueness is global, independent of source and ingestion method.
CREATE TABLE dbo.ChamCongDedupeKey (
 DeduplicationKey char(64) NOT NULL CONSTRAINT PK_ChamCongDedupeKey PRIMARY KEY,
 MaThietBi int NOT NULL,MaNguoiDungMay char(6) NOT NULL,ThoiGianQuet datetime2(0) NOT NULL,
 LoaiSuKien char(1) NOT NULL,RawPunchId bigint NOT NULL,DotDongBoId bigint NOT NULL
);
CREATE TABLE dbo.ChamCongRecalculationOutbox (
 Id bigint IDENTITY(1,1) NOT NULL PRIMARY KEY,DeduplicationKey char(64) NOT NULL,
 MaNhanVien char(6) NOT NULL,ThoiGianQuet datetime2(0) NOT NULL,EventType varchar(30) NOT NULL,
 DotDongBoId bigint NOT NULL,CreatedAt datetime2(0) NOT NULL,
 ProcessedAt datetime2(0) NULL,
 CONSTRAINT UQ_ChamCongOutbox_KeyType UNIQUE(DeduplicationKey,EventType)
);
