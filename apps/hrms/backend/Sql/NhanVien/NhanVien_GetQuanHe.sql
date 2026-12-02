SELECT
    Id,
    RTRIM(MaNhanVien) AS MaNhanVien,
    RTRIM(LoaiQuanHe) AS LoaiQuanHe,
    HoTen,
    SinhNam,
    Tuoi,
    NguoiPhuThuoc,
    DaMat
FROM dbo.NhanVienQuanHe
WHERE MaNhanVien = @MaNhanVien
ORDER BY Id;
