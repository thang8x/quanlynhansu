SELECT Id,MaKy,Nam,Thang,TuNgay,DenNgay,TrangThai,NgayChot,NguoiChot,NgayKhoa,NguoiKhoa,GhiChu,CreatedAt,CreatedBy,UpdatedAt,UpdatedBy FROM dbo.KyChamCong
WHERE (@Nam IS NULL OR Nam=@Nam) AND (@Thang IS NULL OR Thang=@Thang) AND (@TrangThai IS NULL OR TrangThai=@TrangThai)
ORDER BY Nam DESC,Thang DESC,Id DESC;
