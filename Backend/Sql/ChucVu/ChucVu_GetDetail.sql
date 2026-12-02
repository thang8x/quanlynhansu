SELECT RTRIM(MaChucVu) AS MaChucVu, RTRIM(MaBoPhan) AS MaBoPhan, TenChucVu, PhuCapChucVu, LuongCoBan, HeSoLuong
FROM dbo.ChucVu
WHERE MaChucVu = @MaChucVu;
