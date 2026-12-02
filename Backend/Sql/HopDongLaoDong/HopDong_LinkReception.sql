ï»¿UPDATE dbo.TiepNhanNhanSu SET MaNhanVien = @MaNhanVien, UpdatedAt = SYSDATETIME(), UpdatedBy = @User
WHERE Id = @Id AND TrangThai = '5' AND MaNhanVien = @MaNhanVien;
SELECT @@ROWCOUNT;
