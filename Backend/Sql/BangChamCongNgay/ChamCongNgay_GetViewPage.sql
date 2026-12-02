-- The view exposes period boundaries, so join by record ID to filter by the actual work date.
SELECT COUNT_BIG(*)
FROM dbo.VwBangChamCongNgay AS v
INNER JOIN dbo.BangTongHopCongNgay AS n ON n.Id = v.Id
WHERE (@KyChamCongId IS NULL OR v.KyChamCongId = @KyChamCongId)
  AND (@MaBoPhan IS NULL OR v.MaBoPhan = @MaBoPhan)
  AND (@TuNgay IS NULL OR n.NgayChamCong >= @TuNgay)
  AND (@DenNgay IS NULL OR n.NgayChamCong <= @DenNgay)
  AND (@TrangThaiCong IS NULL OR v.TrangThaiCong = @TrangThaiCong)
OPTION (RECOMPILE);

SELECT v.Id, v.KyChamCongId, v.Thang, v.Nam,
       v.TuNgay, v.DenNgay, RTRIM(v.TrangThai) AS TrangThai, n.NgayChamCong,
       RTRIM(v.MaNhanVien) AS MaNhanVien, v.Ho, v.TenDem, v.Ten,
       RTRIM(v.GioiTinh) AS GioiTinh, v.Email, v.NgaySinh, RTRIM(v.MaBoPhan) AS MaBoPhan,
       v.TenBoPhan, RTRIM(v.MaChucVu) AS MaChucVu, v.TenChucVu,
       v.BangPhanCaId, v.ToanCa, RTRIM(v.MaLoaiNghiPhep) AS MaLoaiNghiPhep, RTRIM(v.MaCa) AS MaCa,
       v.TenCa, RTRIM(v.KyHieuCa) AS KyHieuCa, RTRIM(v.LoaiHinhLamViec) AS LoaiHinhLamViec,
       v.GioBatDau, v.GioKetThuc,
       v.TinhCaDem, v.NgayGioVaoThucTe, v.NgayGioRaThucTe, v.ChinhSuaCongLan,
       v.NgayCapNhatLaiCong, v.SoLanQuet, v.SoPhutTieuChuan, v.SoPhutLamViec,
       v.SoPhutVaoTre, v.SoPhutVeSom, v.SoPhutQuaDem, v.NghiPhepHuongLuong,
       v.NgayLe, v.NgayCuoiTuan, v.NghiPhepKhongLuong, v.NghiPhepBu,
       v.Locked, v.TrangThaiCong
FROM dbo.VwBangChamCongNgay AS v
INNER JOIN dbo.BangTongHopCongNgay AS n ON n.Id = v.Id
WHERE (@KyChamCongId IS NULL OR v.KyChamCongId = @KyChamCongId)
  AND (@MaBoPhan IS NULL OR v.MaBoPhan = @MaBoPhan)
  AND (@TuNgay IS NULL OR n.NgayChamCong >= @TuNgay)
  AND (@DenNgay IS NULL OR n.NgayChamCong <= @DenNgay)
  AND (@TrangThaiCong IS NULL OR v.TrangThaiCong = @TrangThaiCong)
ORDER BY n.NgayChamCong DESC, v.Id DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
OPTION (RECOMPILE);
