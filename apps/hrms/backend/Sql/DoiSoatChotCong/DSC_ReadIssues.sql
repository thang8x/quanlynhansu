SELECT COUNT_BIG(*)
FROM dbo.DoiSoatCongChiTiet AS ct
WHERE ct.DoiSoatCongId = @DoiSoatCongId
  AND (@MaNhanVien IS NULL OR ct.MaNhanVien = @MaNhanVien)
  AND (@MaBoPhan IS NULL OR ct.MaBoPhan = @MaBoPhan)
  AND (@TuNgay IS NULL OR ct.NgayCong >= @TuNgay)
  AND (@DenNgay IS NULL OR ct.NgayCong <= @DenNgay)
  AND (@MaQuyTac IS NULL OR ct.MaQuyTacId = @MaQuyTac)
  AND (@TrangThai IS NULL OR ct.TrangThai = @TrangThai)
  AND (@MucDo IS NULL OR ct.MucDo = @MucDo)
  AND (@OnlyBlocking = 0 OR EXISTS (
      SELECT 1 FROM dbo.DoiSoatCongNgoaiLe AS nl
      WHERE nl.MaChiTiet = ct.Id AND nl.ChanChotCong = 1
  ))
OPTION (RECOMPILE);

SELECT ct.Id, ct.DoiSoatCongId, RTRIM(ct.MaNhanVien) AS MaNhanVien,
       RTRIM(ct.MaBoPhan) AS MaBoPhan, ct.NgayCong, ct.PhanCongCaId, ct.MaQuyTacId,
       ct.MucDo, ct.TrangThai, ct.MoTa, ct.GiaTriDuKien, ct.GiaTriThucTe, ct.RowVer
FROM dbo.DoiSoatCongChiTiet AS ct
WHERE ct.DoiSoatCongId = @DoiSoatCongId
  AND (@MaNhanVien IS NULL OR ct.MaNhanVien = @MaNhanVien)
  AND (@MaBoPhan IS NULL OR ct.MaBoPhan = @MaBoPhan)
  AND (@TuNgay IS NULL OR ct.NgayCong >= @TuNgay)
  AND (@DenNgay IS NULL OR ct.NgayCong <= @DenNgay)
  AND (@MaQuyTac IS NULL OR ct.MaQuyTacId = @MaQuyTac)
  AND (@TrangThai IS NULL OR ct.TrangThai = @TrangThai)
  AND (@MucDo IS NULL OR ct.MucDo = @MucDo)
  AND (@OnlyBlocking = 0 OR EXISTS (
      SELECT 1 FROM dbo.DoiSoatCongNgoaiLe AS nl
      WHERE nl.MaChiTiet = ct.Id AND nl.ChanChotCong = 1
  ))
ORDER BY ct.NgayCong DESC, ct.Id DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
OPTION (RECOMPILE);
