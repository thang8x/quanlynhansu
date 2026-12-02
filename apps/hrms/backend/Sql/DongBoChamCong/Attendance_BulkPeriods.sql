SELECT r.DeduplicationKey,k.TrangThai FROM OPENJSON(@Rows)
WITH (DeduplicationKey char(64),Timestamp datetime2(0),Employee char(6)) r
JOIN dbo.KyChamCong k WITH (HOLDLOCK) ON
(k.TuNgay<=CAST(r.Timestamp AS date) AND k.DenNgay>=CAST(r.Timestamp AS date)) OR EXISTS (
 SELECT 1 FROM dbo.PhanCongCa p WHERE p.MaNhanVien=r.Employee
 AND p.NgayLamViec>=DATEADD(day,-1,CAST(r.Timestamp AS date)) AND p.NgayLamViec<=CAST(r.Timestamp AS date)
 AND p.NgayLamViec>=k.TuNgay AND p.NgayLamViec<=k.DenNgay);
