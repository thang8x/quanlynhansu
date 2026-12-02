SELECT [Id], [MaNhanVien], [Ho], [TenDem], [Ten], [NgaySinh],
       [MaBoPhan], [TenBoPhan], [MaChucVu], [TenChucVu],
       [NgayDangKyLichNghi], [TuNgay], [DenNgay], [SoNgayNghi],
       [LyDoNghi], [NgayDuyet], [NguoiDuyetDon], [TinhTrang]
FROM dbo.VwLichSuNhanVienNghiPhep
WHERE [TuNgay] >= @TuNgay
  AND [TuNgay] < @DenNgayExclusive
  AND (@MaBoPhan IS NULL OR [MaBoPhan] = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR [MaNhanVien] = @MaNhanVien)
  AND (@TinhTrang IS NULL OR [TinhTrang] = @TinhTrang)
ORDER BY [NgayDangKyLichNghi] DESC, [Id] DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
