INSERT INTO dbo.ChucVu (MaChucVu, MaBoPhan, TenChucVu, PhuCapChucVu, LuongCoBan, HeSoLuong)
VALUES (@MaChucVu, @MaBoPhan, @TenChucVu, @PhuCapChucVu, @LuongCoBan, @HeSoLuong);
SELECT @@ROWCOUNT;
