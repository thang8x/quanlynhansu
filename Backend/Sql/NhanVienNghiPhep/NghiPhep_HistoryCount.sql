SELECT COUNT_BIG(*)
FROM dbo.VwLichSuNhanVienNghiPhep
WHERE [TuNgay] >= @TuNgay
  AND [TuNgay] < @DenNgayExclusive
  AND (@MaBoPhan IS NULL OR [MaBoPhan] = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR [MaNhanVien] = @MaNhanVien)
  AND (@TinhTrang IS NULL OR [TinhTrang] = @TinhTrang);
