SELECT n.MaNhanVien, j.MaBoPhan FROM dbo.NhanVien n WITH (UPDLOCK,HOLDLOCK)
LEFT JOIN dbo.NhanVienCongViec j WITH (HOLDLOCK) ON j.MaNhanVien=n.MaNhanVien AND j.IsActive=1
WHERE n.MaNhanVien=@Employee;
