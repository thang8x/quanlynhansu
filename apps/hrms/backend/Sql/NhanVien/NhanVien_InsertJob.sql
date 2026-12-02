IF NOT EXISTS (SELECT 1 FROM dbo.BoPhan WITH (HOLDLOCK) WHERE MaBoPhan = @MaBoPhan)
 OR NOT EXISTS (SELECT 1 FROM dbo.ChucVu WITH (HOLDLOCK) WHERE MaChucVu = @MaChucVu)
BEGIN
    SELECT 'INVALID_MASTER_CODE';
    RETURN;
END;
IF @MaNhanVienQuanLy IS NOT NULL AND
   (@MaNhanVienQuanLy = @MaNhanVien OR NOT EXISTS (
       SELECT 1 FROM dbo.NhanVien WITH (HOLDLOCK) WHERE MaNhanVien = @MaNhanVienQuanLy))
BEGIN
    SELECT 'EMPLOYEE_MANAGER_INVALID';
    RETURN;
END;
IF EXISTS (SELECT 1 FROM dbo.NhanVienCongViec WITH (UPDLOCK, HOLDLOCK)
           WHERE MaNhanVien = @MaNhanVien AND IsActive = 1)
BEGIN
    SELECT 'EMPLOYEE_JOB_ALREADY_EXISTS';
    RETURN;
END;
INSERT dbo.NhanVienCongViec
    (MaNhanVien, MaBoPhan, MaChucVu, NgayBoNhiem, NgayKetThuc,
     MaNhanVienQuanLy, IsActive, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy)
VALUES
    (@MaNhanVien, @MaBoPhan, @MaChucVu, @NgayBoNhiem, NULL,
     @MaNhanVienQuanLy, 1, GETDATE(), @User, NULL, NULL);
SELECT CAST(NULL AS varchar(50));
