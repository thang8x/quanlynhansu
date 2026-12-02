-- Check known references even when the database has no foreign keys.
IF NOT EXISTS (SELECT 1 FROM dbo.BoPhan WITH (UPDLOCK, HOLDLOCK) WHERE MaBoPhan = @MaBoPhan)
BEGIN
    SELECT 0;
    RETURN;
END;
IF EXISTS (SELECT 1 FROM dbo.TiepNhanNhanSu WITH (UPDLOCK, HOLDLOCK) WHERE MaBoPhanDuKien = @MaBoPhan)
   OR EXISTS (SELECT 1 FROM dbo.NhanVienCongViec WITH (UPDLOCK, HOLDLOCK) WHERE MaBoPhan = @MaBoPhan)
    THROW 50011, 'DELETE_CONFLICT', 1;
DELETE FROM dbo.BoPhan WHERE MaBoPhan = @MaBoPhan;
SELECT @@ROWCOUNT;
