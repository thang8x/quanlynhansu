INSERT dbo.YeuCauDoiCa
    (Id,NgayLamViec,NgayLamViecCu,MaNhanVienYeuCau,MaNhanVienDoi,
     MaCaCu,MaCaMoi,LyDo,TrangThai,NguoiDuyet,NgayDuyet,CreatedAt,CreatedBy)
VALUES (@Id,@NgayLamViec,@NgayLamViecCu,@Employee,@OtherEmployee,
        @MaCaCu,@MaCaMoi,@LyDo,@TrangThai,@ActorEmployee,@ExecutedAt,@ExecutedAt,@User);
SELECT Id,NgayLamViec,NgayLamViecCu,MaNhanVienYeuCau,MaNhanVienDoi,
    MaCaCu,MaCaMoi,LyDo,TrangThai,NguoiDuyet,NgayDuyet
FROM dbo.YeuCauDoiCa WHERE Id=@Id AND NgayLamViec=@NgayLamViec;
