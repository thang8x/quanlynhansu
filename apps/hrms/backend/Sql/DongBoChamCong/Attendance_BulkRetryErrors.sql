UPDATE e SET TrangThai=r.ErrorStatus,SoLanThuLai=SoLanThuLai+1,XuLyBoi=@Actor,XuLyLuc=@Now
FROM dbo.LoiDongBoChamCong e JOIN OPENJSON(@Rows)
WITH (RowNumber int,ErrorStatus varchar(20)) r ON r.RowNumber=e.SoDongExcel WHERE e.DotDongBoId=@Id;
