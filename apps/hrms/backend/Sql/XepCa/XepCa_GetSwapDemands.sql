SELECT Id,MaPhongBan,MaCa,NgayApDung,ThuTrongTuan,SoLuongToiThieu,SoLuongToiDa
FROM dbo.NhuCauDinhBien WITH (UPDLOCK,HOLDLOCK)
WHERE MaPhongBan IN (@Department,@OtherDepartment);
