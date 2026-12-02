-- OPTIONAL: inspect production execution plans/write overhead before enabling these indexes.
-- Complements the existing general queue index; never invoked by application startup.
SET XACT_ABORT ON; BEGIN TRY BEGIN TRANSACTION;
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.ThongBaoOutbox') AND name='IX_ThongBaoOutbox_EmailPending')
 CREATE INDEX IX_ThongBaoOutbox_EmailPending ON dbo.ThongBaoOutbox(ThoiGianGuiTiep,Id) INCLUDE(SoLanThu,MaxRetry)
 WHERE MaKenh='EMAIL' AND TrangThai='PENDING';
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.ThongBaoOutbox') AND name='IX_ThongBaoOutbox_EmailLease')
 CREATE INDEX IX_ThongBaoOutbox_EmailLease ON dbo.ThongBaoOutbox(LockedUntil,Id) INCLUDE(SoLanThu,DotGuiId)
 WHERE MaKenh='EMAIL' AND TrangThai='PROCESSING';
COMMIT; END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
