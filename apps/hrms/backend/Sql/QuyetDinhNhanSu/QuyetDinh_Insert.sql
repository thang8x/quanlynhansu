INSERT dbo.QuyetDinhNhanSu(SoQuyetDinh,LoaiQuyetDinh,PhamViApDung,CachXacDinhDoiTuong,NgayQuyetDinh,NgayHieuLuc,TieuDe,LyDo,TrangThai,DaChotDanhSach,NguoiDeXuat,NgayDeXuat,GhiChu,CreatedBy,CreatedAt)
VALUES(@SoQuyetDinh,@LoaiQuyetDinh,@PhamViApDung,@CachXacDinhDoiTuong,@NgayQuyetDinh,@NgayHieuLuc,@TieuDe,@LyDo,'01',0,@User,SYSDATETIME(),@GhiChu,@User,SYSDATETIME());
SET @Id=CONVERT(bigint,SCOPE_IDENTITY());
IF @SoQuyetDinh IS NULL UPDATE dbo.QuyetDinhNhanSu SET SoQuyetDinh=CONCAT('QD-',YEAR(@NgayQuyetDinh),'-',@Id) WHERE Id=@Id;
IF EXISTS(SELECT 1 FROM dbo.QuyetDinhNhanSu WITH(UPDLOCK,HOLDLOCK) WHERE Id<>@Id AND SoQuyetDinh=(SELECT SoQuyetDinh FROM dbo.QuyetDinhNhanSu WHERE Id=@Id)) THROW 51000,'QDNS_NUMBER_DUPLICATE',1;
SELECT @Id;
