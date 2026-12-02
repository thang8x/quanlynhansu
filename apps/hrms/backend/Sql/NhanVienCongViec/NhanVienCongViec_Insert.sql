INSERT dbo.NhanVienCongViec
(MaNhanVien, MaBoPhan, MaChucVu, NgayBoNhiem, NgayKetThuc, MaNhanVienQuanLy, IsActive, CreatedAt, CreatedBy)
OUTPUT INSERTED.Id, RTRIM(INSERTED.MaNhanVien) AS MaNhanVien, RTRIM(INSERTED.MaBoPhan) AS MaBoPhan, RTRIM(INSERTED.MaChucVu) AS MaChucVu, INSERTED.NgayBoNhiem, INSERTED.NgayKetThuc, RTRIM(INSERTED.MaNhanVienQuanLy) AS MaNhanVienQuanLy, INSERTED.IsActive, INSERTED.CreatedAt, INSERTED.CreatedBy, INSERTED.UpdatedAt, INSERTED.UpdatedBy
VALUES (@MaNhanVien, @MaBoPhan, @MaChucVu, @NgayBoNhiem, @NgayKetThuc, @MaNhanVienQuanLy, @IsActive, GETDATE(), @UserName);
