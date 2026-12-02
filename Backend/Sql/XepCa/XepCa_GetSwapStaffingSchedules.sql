SELECT pc.*, c.LoaiCa,c.MaBoPhan AS MaBoPhanCa,c.IsActive AS CaIsActive
FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
LEFT JOIN dbo.CaLamViec c WITH (HOLDLOCK) ON c.MaCa=pc.MaCa
WHERE pc.MaBoPhan IN (@Department,@OtherDepartment)
AND pc.NgayLamViec IN (@Date,@OtherDate);
