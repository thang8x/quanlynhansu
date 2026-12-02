SELECT [Thang], [Nam], [TuNgay], [DenNgay], [NgayChot], [TrangThai],
       [MaNhanVien], [Ho], [TenDem], [Ten], [MaBoPhan], [TenBoPhan],
       [MaCa], [KyHieuCa], [NgayChamCong],
       CONVERT(varchar(33), [GioVao], 126) AS [GioVao],
       CONVERT(varchar(33), [GioRa], 126) AS [GioRa],
       [SoPhutLamViec], [SoGioLamViec], [MaLoaiNghiPhep], [LaNgayLe],
       [HienThiCa], [DanhGiaNgayCong], [TrangThaiCong], 
       [NgayNghiPhep]
      ,[NgayNghiHuongLuong]
      ,[NghiLe]
      ,[NgayNghiKhongHuongLuong]
      ,[OTNgayLe]
      ,[OTNgayThuong]
FROM [dbo].[VwBangTongHopNgay]
WHERE [Thang] = @Thang
  AND [Nam] = @Nam
  AND (@MaBoPhan IS NULL OR [MaBoPhan] = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR [MaNhanVien] = @MaNhanVien)
ORDER BY [MaBoPhan], [MaNhanVien], [NgayChamCong], [MaCa], [GioVao], [GioRa];
