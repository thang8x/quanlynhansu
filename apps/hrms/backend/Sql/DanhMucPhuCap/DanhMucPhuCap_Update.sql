UPDATE dbo.DanhMucPhuCap
SET TenPhuCap = @TenPhuCap, LoaiTinh = @LoaiTinh, DonViThoiGian = @DonViThoiGian
WHERE MaPhuCap = @MaPhuCap;
SELECT @@ROWCOUNT;
