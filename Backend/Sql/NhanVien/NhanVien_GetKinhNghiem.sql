SELECT
    Id,
    RTRIM(MaNhanVien) AS MaNhanVien,
    RTRIM(LoaiHinhLamViec) AS LoaiHinhLamViec,
    TenCongTy,
    ChucVu,
    BoPhan,
    RTRIM(TinhThanhPho) AS TinhThanhPho,
    ThangNamBatDau,
    ThangNamKetThuc
FROM dbo.NhanVienKinhNghiem
WHERE MaNhanVien = @MaNhanVien
ORDER BY Id;
