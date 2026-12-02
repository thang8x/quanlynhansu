IF NOT EXISTS (SELECT 1 FROM dbo.CaLamViec WITH (UPDLOCK, HOLDLOCK) WHERE MaCa = @MaCa)
BEGIN SELECT 'Ca lam viec khong ton tai'; RETURN; END;
UPDATE dbo.CaLamViec
SET IsActive = 0, UpdatedAt = SYSDATETIME(), UpdatedBy = @User
WHERE MaCa = @MaCa;
SELECT CAST(NULL AS nvarchar(200));