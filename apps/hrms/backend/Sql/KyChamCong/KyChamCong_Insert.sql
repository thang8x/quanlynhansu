INSERT dbo.KyChamCong (MaKy,Nam,Thang,TuNgay,DenNgay,TrangThai,GhiChu,CreatedAt,CreatedBy)
OUTPUT INSERTED.*
VALUES (@MaKy,@Nam,@Thang,@TuNgay,@DenNgay,@TrangThai,@GhiChu,@CreatedAt,@CreatedBy);
