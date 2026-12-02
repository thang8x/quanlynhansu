-- Use the employee mutex first, matching assignment/create-leave lock order.
DECLARE @Employee char(6), @EmployeeExists bit = 0;
SELECT @Employee = MaNhanVien FROM dbo.NhanVienNghiPhep WHERE Id = @Id;
SELECT @EmployeeExists = 1 FROM dbo.NhanVien WITH (UPDLOCK, HOLDLOCK) WHERE MaNhanVien = @Employee;
SELECT Id, MaNhanVien, MaBoPhan, MaChucVu, TuNgay, DenNgay, LoaiNghiPhep, TinhTrang,
       @EmployeeExists AS EmployeeExists
FROM dbo.NhanVienNghiPhep WITH (UPDLOCK, HOLDLOCK)
WHERE Id = @Id AND MaNhanVien = @Employee;
