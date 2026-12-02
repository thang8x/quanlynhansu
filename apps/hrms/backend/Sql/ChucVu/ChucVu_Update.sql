UPDATE dbo.ChucVu
SET TenChucVu = @TenChucVu,
    MaBoPhan = @MaBoPhan,
    PhuCapChucVu = @PhuCapChucVu,
    LuongCoBan = @LuongCoBan,
    HeSoLuong = @HeSoLuong
WHERE MaChucVu = @MaChucVu;
SELECT @@ROWCOUNT;
