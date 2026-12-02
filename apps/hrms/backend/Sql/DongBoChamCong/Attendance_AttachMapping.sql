UPDATE dbo.DuLieuChamCongGoc SET MaNhanVien=@Employee WHERE Id=@Id AND ThoiGianQuet=@Time AND MaNhanVien IS NULL;
