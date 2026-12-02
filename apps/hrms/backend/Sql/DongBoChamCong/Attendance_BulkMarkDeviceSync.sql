UPDATE d SET LanDongBoCuoi=@Now
FROM dbo.ThietBiChamCong d JOIN OPENJSON(@Rows) r ON d.MaThietBi=CAST(r.value AS int);
