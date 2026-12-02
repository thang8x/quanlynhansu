INSERT dbo.PhanCongCa
(Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,
 TrangThai,NguonPhanCong,ToanCa,MaLoaiNghiPhep,GhiChu,CreatedAt,CreatedBy,GioCongChuan,HeSoCa,IsLocked)
OUTPUT INSERTED.Id
VALUES (NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence,@Date,@Employee,@Shift,@Department,@Position,@Start,@End,
 @Status,@Source,@Full,@Leave,NULL,@Now,@User,@Hours,@Factor,@Locked);
