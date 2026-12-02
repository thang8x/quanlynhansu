INSERT INTO dbo.DanhMucPhuCap (MaPhuCap, TenPhuCap, LoaiTinh, DonViThoiGian)
VALUES (@MaPhuCap, @TenPhuCap, @LoaiTinh, @DonViThoiGian);
SELECT @@ROWCOUNT;
