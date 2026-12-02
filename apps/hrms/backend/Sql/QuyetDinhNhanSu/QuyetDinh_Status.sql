UPDATE dbo.QuyetDinhNhanSu SET TrangThai=@TrangThai,
 DaChotDanhSach=CASE WHEN @TrangThai='03' THEN 0 WHEN @TrangThai IN('02','04','05') THEN 1 ELSE DaChotDanhSach END,
 NgayChotDanhSach=CASE WHEN @TrangThai='03' THEN NULL WHEN @TrangThai IN('02','04','05') THEN COALESCE(NgayChotDanhSach,SYSDATETIME()) ELSE NgayChotDanhSach END,
 NguoiBanHanh=CASE WHEN @TrangThai='05' THEN @User ELSE NguoiBanHanh END,
 NgayBanHanh=CASE WHEN @TrangThai='05' THEN SYSDATETIME() ELSE NgayBanHanh END,
 UpdatedBy=@User,UpdatedAt=SYSDATETIME()
WHERE Id=@Id AND RowVersion=@RowVersion;
IF @@ROWCOUNT<>1 THROW 51000,'QDNS_CONFLICT',1;
