UPDATE dbo.DotDongBoChamCong SET TongBanGhi=@Total,SoBanGhiMoi=@New,SoBanGhiTrung=@Duplicate,SoBanGhiLoi=@Errors,
SoBanGhiChuaMapping=@Unmapped,SoLogDenMuon=@Late,BatDauDuLieu=@From,KetThucDuLieu=@To,TrangThai=@Status,ThongBao=@Message,KetThucDongBo=@Finished
WHERE Id=@Id;
