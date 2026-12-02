SELECT Id,MaKy,Nam,Thang,TuNgay,DenNgay,TrangThai,NgayChot,NguoiChot,NgayKhoa,NguoiKhoa,GhiChu,CreatedAt,CreatedBy,UpdatedAt,UpdatedBy FROM dbo.KyChamCong WITH (UPDLOCK,HOLDLOCK) WHERE Id=@Id;
