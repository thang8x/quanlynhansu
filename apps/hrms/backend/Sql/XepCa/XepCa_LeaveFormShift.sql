SELECT TOP (2) RTRIM(p.MaCa) AS MaCa,
       CONVERT(char(8), c.GioBatDau, 108) AS GioBatDau,
       CONVERT(char(8), c.GioKetThuc, 108) AS GioKetThuc,
       c.QuaNgay AS QuaDem
FROM dbo.PhanCongCa p
LEFT JOIN dbo.CaLamViec c ON c.MaCa = p.MaCa
WHERE p.MaNhanVien = @MaNhanVien
  AND p.NgayLamViec = @Ngay
  AND p.TrangThai <> '5'
  AND (@MaBoPhan IS NULL OR p.MaBoPhan = @MaBoPhan)
ORDER BY p.Id;
