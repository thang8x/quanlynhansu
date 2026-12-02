SELECT RawPunchId AS Id,ThoiGianQuet FROM dbo.ChamCongDedupeKey WITH (UPDLOCK,HOLDLOCK) WHERE DeduplicationKey=@Key;
