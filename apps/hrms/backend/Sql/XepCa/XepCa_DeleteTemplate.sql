DECLARE @Existing int;
SELECT @Existing = COUNT(*) FROM dbo.LichLamViecMau WITH (TABLOCKX, HOLDLOCK) WHERE MaMau = @MaMau;
IF @Existing = 0 BEGIN SELECT 'Mau lich khong ton tai'; RETURN; END;
UPDATE dbo.LichLamViecMau SET IsActive = 0, UpdatedAt = SYSDATETIME(), UpdatedBy = @User WHERE MaMau = @MaMau;
SELECT CAST(NULL AS nvarchar(200));
