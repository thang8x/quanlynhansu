SELECT Id, RTRIM(MaNhanVien) AS MaNhanVien, RTRIM(MaBoPhan) AS MaBoPhan, RTRIM(MaChucVu) AS MaChucVu, NgayBoNhiem, NgayKetThuc, RTRIM(MaNhanVienQuanLy) AS MaNhanVienQuanLy, IsActive, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy FROM dbo.NhanVienCongViec
WHERE (@MaNhanVien IS NULL OR MaNhanVien = @MaNhanVien)
AND (@IsActive IS NULL OR IsActive = @IsActive)
ORDER BY Id DESC;
