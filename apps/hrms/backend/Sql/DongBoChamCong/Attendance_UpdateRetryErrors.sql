UPDATE dbo.LoiDongBoChamCong SET SoLanThuLai=SoLanThuLai+1,TrangThai=@Status,XuLyBoi=@Actor,XuLyLuc=@Now
WHERE DotDongBoId=@Batch AND SoDongExcel=@Row;
