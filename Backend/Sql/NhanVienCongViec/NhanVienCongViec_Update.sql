UPDATE dbo.NhanVienCongViec SET
MaNhanVien = @MaNhanVien, MaBoPhan = @MaBoPhan, MaChucVu = @MaChucVu,
NgayBoNhiem = @NgayBoNhiem, NgayKetThuc = @NgayKetThuc,
MaNhanVienQuanLy = @MaNhanVienQuanLy, IsActive = @IsActive,
UpdatedAt = GETDATE(), UpdatedBy = @UserName
OUTPUT INSERTED.Id, RTRIM(INSERTED.MaNhanVien) AS MaNhanVien, RTRIM(INSERTED.MaBoPhan) AS MaBoPhan, RTRIM(INSERTED.MaChucVu) AS MaChucVu, INSERTED.NgayBoNhiem, INSERTED.NgayKetThuc, RTRIM(INSERTED.MaNhanVienQuanLy) AS MaNhanVienQuanLy, INSERTED.IsActive, INSERTED.CreatedAt, INSERTED.CreatedBy, INSERTED.UpdatedAt, INSERTED.UpdatedBy
WHERE Id = @Id;
