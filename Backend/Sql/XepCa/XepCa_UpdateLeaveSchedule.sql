UPDATE dbo.PhanCongCa
SET MaLoaiNghiPhep=@Code,ToanCa=@Full,ThoiGianBatDau=@Start,ThoiGianKetThuc=@End,UpdatedAt=@Now,UpdatedBy=@User
WHERE NgayLamViec=@Date AND Id=@Id AND MaNhanVien=@Employee;
