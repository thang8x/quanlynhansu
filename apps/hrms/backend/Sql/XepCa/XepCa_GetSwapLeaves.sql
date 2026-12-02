SELECT MaNhanVien,TuNgay,DenNgay
FROM dbo.NhanVienNghiPhep WITH (UPDLOCK,HOLDLOCK)
WHERE MaNhanVien IN (@Employee,@OtherEmployee);
