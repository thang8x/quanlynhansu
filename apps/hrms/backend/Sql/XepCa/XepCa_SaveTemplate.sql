-- Caller supplies the existing UnitOfWorks transaction. Lock the small template table
-- because the current database has no unique (MaMau, ThuTrongTuan) index.
DECLARE @Existing int;
SELECT @Existing = COUNT(*) FROM dbo.LichLamViecMau WITH (TABLOCKX, HOLDLOCK) WHERE MaMau = @MaMau;
IF (@Create = 1 AND @Existing > 0) BEGIN SELECT 'Mau lich da ton tai'; RETURN; END;
IF (@Create = 0 AND @Existing = 0) BEGIN SELECT 'Mau lich khong ton tai'; RETURN; END;
IF @MaBoPhan IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.BoPhan WITH (HOLDLOCK) WHERE MaBoPhan = @MaBoPhan)
BEGIN SELECT 'Bo phan khong ton tai'; RETURN; END;
DECLARE @Rows table (Thu tinyint NOT NULL PRIMARY KEY, MaCa char(5) NOT NULL);
INSERT @Rows SELECT ThuTrongTuan, MaCa FROM OPENJSON(@Days)
WITH (ThuTrongTuan tinyint '$.ThuTrongTuan', MaCa char(5) '$.MaCa');
IF EXISTS (SELECT 1 FROM @Rows r LEFT JOIN dbo.CaLamViec c WITH (HOLDLOCK) ON c.MaCa = r.MaCa
    WHERE c.MaCa IS NULL OR c.IsActive = 0 OR c.LoaiHinhLamViec NOT IN ('1','C') OR (@MaBoPhan IS NOT NULL AND c.MaBoPhan IS NOT NULL AND c.MaBoPhan <> @MaBoPhan)
      OR (@MaBoPhan IS NULL AND c.MaBoPhan IS NOT NULL))
BEGIN SELECT 'Ca lam viec khong hop le'; RETURN; END;
UPDATE dbo.LichLamViecMau SET TenMau=@TenMau,MaBoPhan=@MaBoPhan WHERE MaMau=@MaMau;
UPDATE m SET TenMau = @TenMau, MaBoPhan = @MaBoPhan, MaCa = r.MaCa,
    IsActive = @IsActive, UpdatedAt = SYSDATETIME(), UpdatedBy = @User
FROM dbo.LichLamViecMau m JOIN @Rows r ON r.Thu = m.ThuTrongTuan WHERE m.MaMau = @MaMau;
UPDATE m SET IsActive = 0, UpdatedAt = SYSDATETIME(), UpdatedBy = @User
FROM dbo.LichLamViecMau m WHERE MaMau = @MaMau AND NOT EXISTS (SELECT 1 FROM @Rows r WHERE r.Thu = m.ThuTrongTuan);
INSERT dbo.LichLamViecMau (MaMau, TenMau, MaBoPhan, ThuTrongTuan, MaCa, IsActive, CreatedAt, CreatedBy)
SELECT @MaMau, @TenMau, @MaBoPhan, r.Thu, r.MaCa, @IsActive, SYSDATETIME(), @User
FROM @Rows r WHERE NOT EXISTS (SELECT 1 FROM dbo.LichLamViecMau m WHERE m.MaMau = @MaMau AND m.ThuTrongTuan = r.Thu);
SELECT CAST(NULL AS nvarchar(200));

