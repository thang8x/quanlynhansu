SELECT [Id], [TenNgayLe], [TuNgay], [DenNgay], [Nam], [LoaiNgayLe], [TrangThai]
FROM [dbo].[NgayLe]
WHERE [TrangThai] = 1
  AND [TuNgay] <= @DenNgay
  AND [DenNgay] >= @TuNgay
ORDER BY [TuNgay], [Id];
