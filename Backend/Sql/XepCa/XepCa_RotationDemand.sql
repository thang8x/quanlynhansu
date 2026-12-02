SELECT Id,RTRIM(MaCa) MaCa,NgayApDung,ThuTrongTuan,SoLuongToiThieu,SoLuongToiDa
FROM dbo.NhuCauDinhBien WITH (HOLDLOCK)
WHERE MaPhongBan=@MaBoPhan AND (NgayApDung IS NULL OR NgayApDung BETWEEN @TuNgay AND @DenNgay)
ORDER BY MaCa,NgayApDung,ThuTrongTuan,Id;
