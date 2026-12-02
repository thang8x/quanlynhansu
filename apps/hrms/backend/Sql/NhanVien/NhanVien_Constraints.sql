-- Apply once during deployment after checking the actual database schema.
-- Resolve conflicting active jobs explicitly before adding this constraint.
IF EXISTS (SELECT MaNhanVien FROM NhanVienCongViec WHERE IsActive = 1
           GROUP BY MaNhanVien HAVING COUNT(*) > 1)
    THROW 50002, 'Resolve duplicate active jobs before deployment.', 1;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('NhanVienCongViec')
               AND name = 'UX_NhanVienCongViec_Active')
    CREATE UNIQUE INDEX UX_NhanVienCongViec_Active
        ON NhanVienCongViec(MaNhanVien) WHERE IsActive = 1;
