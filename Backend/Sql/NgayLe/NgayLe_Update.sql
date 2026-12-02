UPDATE dbo.NgayLe
SET TenNgayLe=@TenNgayLe,TuNgay=@TuNgay,DenNgay=@DenNgay,Nam=@Nam,LoaiNgayLe=@LoaiNgayLe,
    GhiChu=@GhiChu,TrangThai=@TrangThai,UpdatedAt=@Now,UpdatedBy=@User
OUTPUT INSERTED.*
WHERE Id=@Id;
