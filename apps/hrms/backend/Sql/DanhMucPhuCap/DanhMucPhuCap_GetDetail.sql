SELECT RTRIM(MaPhuCap) AS MaPhuCap, TenPhuCap, RTRIM(LoaiTinh) AS LoaiTinh, DonViThoiGian
FROM dbo.DanhMucPhuCap
WHERE MaPhuCap = @MaPhuCap;
