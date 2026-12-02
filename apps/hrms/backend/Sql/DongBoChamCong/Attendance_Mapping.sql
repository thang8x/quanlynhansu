SELECT m.MaNhanVien FROM dbo.NhanVienMaChamCong m WITH (HOLDLOCK)
JOIN dbo.NhanVien n ON n.MaNhanVien=m.MaNhanVien
WHERE m.MaThietBi=@Device AND m.MaNguoiDungMay=@UserId AND m.TuNgay<=@Date
AND (m.DenNgay IS NULL OR m.DenNgay>=@Date);
