INSERT dbo.NgayLe (TenNgayLe,TuNgay,DenNgay,Nam,LoaiNgayLe,GhiChu,TrangThai,CreatedAt,CreatedBy)
OUTPUT INSERTED.*
VALUES (@TenNgayLe,@TuNgay,@DenNgay,@Nam,@LoaiNgayLe,@GhiChu,@TrangThai,@Now,@User);
