-- Resolve the exact period from the monthly summary. The view only exposes month and year.
SELECT v.Id, m.KyChamCongId, v.Nam, v.Thang, k.TuNgay, k.DenNgay,
       v.NgayChot, v.NguoiChot, v.NgayKhoa, v.NguoiKhoa,
       -- A simple CASE with WHEN NULL in the view never matches SQL NULL.
       CASE WHEN v.NgayChot IS NULL THEN N'CHUA_CHOT_CONG' ELSE N'DA_CHOT_CONG' END AS TrangThai,
       RTRIM(v.MaNhanVien) AS MaNhanVien, v.Ho, v.Ten, v.TenDem, RTRIM(v.GioiTinh) AS GioiTinh,
       v.NgaySinh, v.Email, v.SoDienThoai, RTRIM(v.MaBoPhan) AS MaBoPhan, v.TenBoPhan,
       RTRIM(v.MaChucVu) AS MaChucVu, v.TenChucVu,
       v.SoNgayCongChuan, v.SoNgayCongThucTe, v.SoNgayDiMuon, v.SoNgayVeSom, v.SoPhutDiMuon,
       v.SoPhutVeSom, v.SoPhutQuaDem, v.SoNgayNghi, v.SoPhutTangCa, v.SoNgayTangCa,
       v.SoNgayNghiHuongLuong, v.SoNgayNghiKhongHuongLuong, v.SoNgayNghiChinhSach,
       v.SoNgayNghiBu, v.TongSoNgayHuongLuong
FROM dbo.VwChiTietBangChamCongThang AS v
INNER JOIN dbo.BangTongHopCongThang AS m ON m.Id = v.Id
INNER JOIN dbo.KyChamCong AS k ON k.Id = m.KyChamCongId
WHERE (@Thang IS NULL OR v.Thang = @Thang)
  AND (@Nam IS NULL OR v.Nam = @Nam)
  AND (@KyChamCongId IS NULL OR m.KyChamCongId = @KyChamCongId)
  AND (@MaBoPhan IS NULL OR v.MaBoPhan = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR v.MaNhanVien = @MaNhanVien)
ORDER BY v.MaBoPhan, v.MaNhanVien, v.Id;
