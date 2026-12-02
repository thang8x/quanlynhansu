UPDATE p SET MaNhanVien=r.Employee
FROM dbo.DuLieuChamCongGoc p JOIN OPENJSON(@Rows)
WITH (Id bigint,Timestamp datetime2(0),Employee char(6)) r ON p.Id=r.Id AND p.ThoiGianQuet=r.Timestamp
WHERE p.MaNhanVien IS NULL;
