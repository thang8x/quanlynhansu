SELECT COUNT(*) FROM dbo.NhanVienNghiPhep WITH (UPDLOCK,HOLDLOCK)
WHERE MaNhanVien=@Employee AND TuNgay<@To AND DenNgay>@From;
