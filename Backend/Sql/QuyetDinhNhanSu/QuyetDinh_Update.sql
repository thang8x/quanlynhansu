UPDATE dbo.QuyetDinhNhanSu SET SoQuyetDinh=COALESCE(@SoQuyetDinh,SoQuyetDinh),LoaiQuyetDinh=@LoaiQuyetDinh,PhamViApDung=@PhamViApDung,
 CachXacDinhDoiTuong=@CachXacDinhDoiTuong,NgayQuyetDinh=@NgayQuyetDinh,NgayHieuLuc=@NgayHieuLuc,TieuDe=@TieuDe,LyDo=@LyDo,GhiChu=@GhiChu,UpdatedBy=@User,UpdatedAt=SYSDATETIME()
WHERE Id=@Id AND RowVersion=@RowVersion AND TrangThai IN('01','03');
IF @@ROWCOUNT<>1 THROW 51000,'QDNS_CONFLICT',1;
