INSERT dbo.DuLieuChamCongGoc (ThoiGianQuet,MaThietBi,MaNguoiDungMay,MaNhanVien,Nguon,LoaiSuKien,MaSuKienNguon,MaYeuCauBoSung,LyDo,CreatedBy,CreatedAt,DotDongBoId)
OUTPUT INSERTED.Id VALUES (@Time,@Device,@UserId,@Employee,@Source,@Event,@SourceEvent,@Supplement,@Reason,@Actor,@Now,@Batch);
