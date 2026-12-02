SELECT
    Id,
    RTRIM(MaNhanVien) AS MaNhanVien,
    RTRIM(MucDaoTao) AS MucDaoTao,
    TruongDaoTao,
    NoiDungDaoTao,
    ChungChi,
    ThangNamHoanThanh
FROM dbo.NhanVienQuaTrinhDaoTao
WHERE MaNhanVien = @MaNhanVien
ORDER BY Id;
