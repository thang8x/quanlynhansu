INSERT dbo.DotDongBoChamCong (MaThietBi,PhuongThuc,NguonDuLieu,TenFile,FileHashSHA256,FileSizeBytes,BatDauDongBo,TrangThai,CreatedBy,ProfileJson,RetryOfDotDongBoId)
OUTPUT INSERTED.Id VALUES (@Device,@Method,@Source,@File,@Hash,@Size,@Now,@Status,@User,@Profile,@Retry);
