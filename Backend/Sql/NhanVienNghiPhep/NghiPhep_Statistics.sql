SELECT COUNT_BIG(CASE WHEN [TinhTrang] = @TaoMoi THEN 1 END) AS DonDuocTao,
       COUNT_BIG(CASE WHEN [TinhTrang] = @DaDuyet THEN 1 END) AS DonDuocDuyet,
       COUNT_BIG(CASE WHEN [TinhTrang] = @Huy THEN 1 END) AS DonHuy
FROM dbo.VwLichSuNhanVienNghiPhep
WHERE [TuNgay] < @DenNgayExclusive
  AND [TuNgay] >= @TuNgay
  AND [MaNhanVien] = @MaNhanVien
  AND (@MaBoPhan IS NULL OR [MaBoPhan] = @MaBoPhan);
