SELECT TOP(1) Id,ThoiGianQuet,MaNhanVien FROM dbo.DuLieuChamCongGoc WITH (UPDLOCK,HOLDLOCK)
WHERE MaThietBi=@Device AND MaNguoiDungMay=@UserId AND ThoiGianQuet=@Time AND LoaiSuKien=@Event
ORDER BY Id;
