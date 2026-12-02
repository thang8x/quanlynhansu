-- Run only after disabling writes from the overtime application.
SET XACT_ABORT ON;
BEGIN TRANSACTION;

IF OBJECT_ID(N'dbo.NhanVienTangCaAudit', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM dbo.NhanVienTangCaAudit WITH (TABLOCKX, HOLDLOCK))
        THROW 52601, N'OVERTIME_AUDIT_CONTAINS_HISTORY', 1;
    DROP TABLE dbo.NhanVienTangCaAudit;
END;

COMMIT TRANSACTION;
