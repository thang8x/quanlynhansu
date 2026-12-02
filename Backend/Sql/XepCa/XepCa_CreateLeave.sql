INSERT dbo.NhanVienNghiPhep
(MaNhanVien,NgayDangKyLichNghi,TuNgay,DenNgay,LyDoNghi,LoaiNghiPhep,SoNgayNghi,TinhTrang,CreatedBy,CreatedAt)
OUTPUT INSERTED.Id
VALUES (@MaNhanVien,@NgayDangKyLichNghi,@TuNgay,@DenNgay,@LyDoNghi,@LoaiNghiPhep,@SoNgayNghi,'A',@User,@Now);
