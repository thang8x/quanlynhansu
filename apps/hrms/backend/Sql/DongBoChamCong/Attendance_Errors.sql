SELECT Id,DotDongBoId,SoDongExcel,MaThietBi,MaNguoiDungMay,ThoiGianQuetRaw,MaLoi,NoiDungLoi,TrangThai,SoLanThuLai,CreatedAt
FROM dbo.LoiDongBoChamCong WHERE DotDongBoId=@Id ORDER BY Id OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
