SELECT r.Id, r.NgayLamViec, r.NgayLamViecCu, r.MaNhanVienYeuCau, r.MaNhanVienDoi, r.MaCaCu, r.MaCaMoi,
    r.LyDo, r.TrangThai, r.NguoiDuyet, r.NgayDuyet
FROM dbo.YeuCauDoiCa r
WHERE r.NgayLamViec >= @TuNgay AND r.NgayLamViec < @DenNgay
  AND (@TrangThai IS NULL OR r.TrangThai = @TrangThai)
ORDER BY r.NgayLamViec, r.Id;
