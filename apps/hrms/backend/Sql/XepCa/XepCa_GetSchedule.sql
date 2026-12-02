SELECT pc.Id, pc.NgayLamViec, pc.MaNhanVien, pc.MaNhanVienThaThe, pc.GioCongChuan, pc.HeSoCa, pc.IsLocked,
 LTRIM(RTRIM(CONCAT(nv.Ho,N' ',NULLIF(nv.TenDem,N''),N' ',nv.Ten))) HoTen,
 pc.MaBoPhan,bp.TenBoPhan,pc.MaChucVu,cv.TenChucVu,pc.MaCa,ca.TenCa,ca.KyHieuCa,
 pc.ThoiGianBatDau, pc.ThoiGianKetThuc,
 CONVERT(bit,CASE WHEN CONVERT(date, pc.ThoiGianKetThuc) > CONVERT(date, pc.ThoiGianBatDau) THEN 1 ELSE 0 END) QuaNgay,
 pc.TrangThai,pc.NguonPhanCong,pc.ToanCa,pc.MaLoaiNghiPhep,pc.GhiChu
FROM dbo.PhanCongCa pc
JOIN dbo.NhanVien nv ON nv.MaNhanVien = pc.MaNhanVien
LEFT JOIN dbo.BoPhan bp ON bp.MaBoPhan = pc.MaBoPhan
LEFT JOIN dbo.ChucVu cv ON cv.MaChucVu = pc.MaChucVu
LEFT JOIN dbo.CaLamViec ca ON ca.MaCa = pc.MaCa
WHERE pc.Id = @Id AND pc.NgayLamViec = @NgayLamViec;
