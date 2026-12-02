SELECT n.MaNhanVien,n.TrangThaiNhanVien,n.NgayNghiViec,j.Id AS JobId,j.MaBoPhan,j.MaChucVu
FROM dbo.NhanVien n WITH (UPDLOCK,HOLDLOCK)
JOIN dbo.NhanVienCongViec j WITH (UPDLOCK,HOLDLOCK) ON j.MaNhanVien=n.MaNhanVien
WHERE j.IsActive=1;
