SELECT p.Id, p.NgayLamViec, p.MaBoPhan, p.MaCa, p.MaLoaiNghiPhep,
       p.ThoiGianBatDau, p.ThoiGianKetThuc, c.GioBatDau, c.GioKetThuc, c.QuaNgay
FROM dbo.PhanCongCa p WITH (UPDLOCK, HOLDLOCK)
LEFT JOIN dbo.CaLamViec c WITH (HOLDLOCK) ON c.MaCa = p.MaCa
WHERE p.MaNhanVien = @Employee AND p.NgayLamViec >= @From AND p.NgayLamViec < @To
  AND p.TrangThai <> '5'
ORDER BY p.NgayLamViec, p.Id;
