SELECT COUNT(*)
FROM dbo.NhanVienNghiPhep WITH (UPDLOCK, HOLDLOCK)
WHERE MaNhanVien = @Employee AND Id <> @Id AND TinhTrang = 'A'
  AND TuNgay < @To
  AND (DenNgay > @From
       OR (CONVERT(time, DenNgay) = '00:00:00' AND CONVERT(date, DenNgay) >= CONVERT(date, @From)));
