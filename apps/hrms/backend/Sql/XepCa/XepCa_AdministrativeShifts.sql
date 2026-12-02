SELECT MaCa,KyHieuCa,MaBoPhan,LoaiHinhLamViec,GioBatDau,GioKetThuc,QuaNgay,IsActive
FROM dbo.CaLamViec WITH (HOLDLOCK);
