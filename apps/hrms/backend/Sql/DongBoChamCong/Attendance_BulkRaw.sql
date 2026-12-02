SELECT r.DeduplicationKey,p.Id,p.ThoiGianQuet,p.MaNhanVien FROM OPENJSON(@Rows) WITH (RowNumber int,DeviceId int,DeviceUserId varchar(6),Timestamp datetime2(0),EventCode char(1),DeduplicationKey char(64)) r
JOIN dbo.DuLieuChamCongGoc p WITH (UPDLOCK,HOLDLOCK) ON p.MaThietBi=r.DeviceId
AND p.MaNguoiDungMay=r.DeviceUserId AND p.ThoiGianQuet=r.Timestamp AND p.LoaiSuKien=r.EventCode;
