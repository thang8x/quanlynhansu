-- Check known references even when the database has no foreign keys.
IF NOT EXISTS (SELECT 1 FROM dbo.ChucVu WITH (UPDLOCK, HOLDLOCK) WHERE MaChucVu = @MaChucVu)
BEGIN
    SELECT 0;
    RETURN;
END;
IF EXISTS (SELECT 1 FROM dbo.TiepNhanNhanSu WITH (UPDLOCK, HOLDLOCK) WHERE MaChucVuDuKien = @MaChucVu)
   OR EXISTS (SELECT 1 FROM dbo.NhanVienCongViec WITH (UPDLOCK, HOLDLOCK) WHERE MaChucVu = @MaChucVu)
    THROW 50011, 'DELETE_CONFLICT', 1;
DELETE FROM dbo.ChucVu WHERE MaChucVu = @MaChucVu;
SELECT @@ROWCOUNT;
