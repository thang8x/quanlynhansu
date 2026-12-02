-- Do not delete job history, even when a database FK enables cascade deletion.
IF EXISTS (SELECT 1 FROM NhanVienCongViec WITH (UPDLOCK, HOLDLOCK) WHERE MaNhanVien = @MaNhanVien)
    THROW 50003, 'DELETE_CONFLICT', 1;
DELETE FROM NhanVien
WHERE MaNhanVien = @MaNhanVien;

SELECT @@ROWCOUNT AS AffectedRows;
