INSERT dbo.ChamCongRecalculationOutbox (DeduplicationKey,MaNhanVien,ThoiGianQuet,EventType,DotDongBoId,CreatedAt)
VALUES (@Key,@Employee,@Time,@Kind,@Batch,@Now);
