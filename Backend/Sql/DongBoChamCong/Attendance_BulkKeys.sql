SELECT r.DeduplicationKey,k.RawPunchId AS Id,k.ThoiGianQuet FROM OPENJSON(@Rows) WITH (RowNumber int,DeviceId int,DeviceUserId varchar(6),Timestamp datetime2(0),EventCode char(1),DeduplicationKey char(64)) r
JOIN dbo.ChamCongDedupeKey k WITH (UPDLOCK,HOLDLOCK) ON k.DeduplicationKey=r.DeduplicationKey;
