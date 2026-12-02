UPDATE dbo.KyChamCong
SET MaKy=@MaKy,Nam=@Nam,Thang=@Thang,TuNgay=@TuNgay,DenNgay=@DenNgay,TrangThai=@TrangThai,
    NgayChot=@NgayChot,NguoiChot=@NguoiChot,NgayKhoa=@NgayKhoa,NguoiKhoa=@NguoiKhoa,
    GhiChu=@GhiChu,UpdatedAt=@UpdatedAt,UpdatedBy=@UpdatedBy
OUTPUT INSERTED.*
WHERE Id=@Id AND TrangThai=@ExpectedStatus;
