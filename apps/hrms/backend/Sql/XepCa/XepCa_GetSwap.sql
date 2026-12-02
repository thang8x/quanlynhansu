SELECT Id,NgayLamViec,NgayLamViecCu,MaNhanVienYeuCau,MaNhanVienDoi,MaCaCu,MaCaMoi,LyDo,TrangThai,NguoiDuyet,NgayDuyet
FROM dbo.YeuCauDoiCa WHERE Id = @Id AND NgayLamViec = @NgayLamViec;
