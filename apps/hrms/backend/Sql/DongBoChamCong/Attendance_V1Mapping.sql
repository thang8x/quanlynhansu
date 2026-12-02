SELECT r.RowNumber,m.MaNhanVien FROM OPENJSON(@Rows)
WITH (RowNumber int,DeviceId int,DeviceUserId varchar(6),Timestamp datetime2(0)) r
JOIN dbo.NhanVienMaChamCong m ON m.MaThietBi=r.DeviceId AND m.MaNguoiDungMay=r.DeviceUserId
AND m.TuNgay<=CAST(r.Timestamp AS date) AND (m.DenNgay IS NULL OR m.DenNgay>=CAST(r.Timestamp AS date));
