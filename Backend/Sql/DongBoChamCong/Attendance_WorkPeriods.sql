SELECT k.TrangThai FROM dbo.KyChamCong k WITH (HOLDLOCK)
WHERE (k.TuNgay<=@Date AND k.DenNgay>=@Date) OR EXISTS (
 SELECT 1 FROM dbo.PhanCongCa p WHERE p.MaNhanVien=@Employee
 AND p.NgayLamViec>=@Previous AND p.NgayLamViec<=@Date
 AND p.NgayLamViec>=k.TuNgay AND p.NgayLamViec<=k.DenNgay);
