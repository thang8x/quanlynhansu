-- Execute in the caller's transaction. One round trip for all employees/dates.
-- Lock employee rows first: assignment and swap approval share this locking order.
SELECT nv.MaNhanVien,nv.TrangThaiNhanVien,nv.NgayNghiViec INTO #Employees
FROM dbo.NhanVien nv WITH (UPDLOCK,HOLDLOCK)
WHERE nv.MaNhanVien IN (SELECT CONVERT(char(6),value) FROM OPENJSON(@Employees));
IF @MaMau IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.LichLamViecMau WITH (HOLDLOCK) WHERE MaMau=@MaMau AND IsActive=1)
    THROW 51000, 'Mau lich khong ton tai', 1;
IF @MaBoPhan IS NOT NULL AND NOT EXISTS (SELECT 1 FROM dbo.BoPhan WITH (HOLDLOCK) WHERE MaBoPhan=@MaBoPhan)
    THROW 51000, 'Bo phan khong ton tai', 1;
DECLARE @Days table (Ngay date PRIMARY KEY);
;WITH dates AS (SELECT @TuNgay Ngay UNION ALL SELECT DATEADD(day,1,Ngay) FROM dates WHERE DATEADD(day,1,Ngay)<@DenNgay)
INSERT @Days SELECT Ngay FROM dates OPTION(MAXRECURSION 366);
SELECT CONVERT(char(6),e.value) MaNhanVien,d.Ngay NgayLamViec,
 COALESCE(@MaCa,m.MaCa) MaCa,j.MaBoPhan,j.MaChucVu,
 DATEADD(second,DATEDIFF(second,CONVERT(time,'00:00'),
     CASE WHEN @GioBatDau IS NOT NULL AND @GioKetThuc IS NOT NULL THEN @GioBatDau ELSE c.GioBatDau END),
     CONVERT(datetime2(0),d.Ngay)) ThoiGianBatDau,
 DATEADD(second,DATEDIFF(second,CONVERT(time,'00:00'),
     CASE WHEN @GioBatDau IS NOT NULL AND @GioKetThuc IS NOT NULL THEN @GioKetThuc ELSE c.GioKetThuc END),
     DATEADD(day,CASE WHEN @GioBatDau IS NOT NULL AND @GioKetThuc IS NOT NULL
         THEN CASE WHEN @GioKetThuc<@GioBatDau THEN 1 ELSE 0 END
         WHEN c.QuaNgay=1 THEN 1 ELSE 0 END,CONVERT(datetime2(0),d.Ngay))) ThoiGianKetThuc,
 CAST(NULL AS nvarchar(200)) Message,CAST(NULL AS bigint) Id
INTO #Rows
FROM OPENJSON(@Employees) e CROSS JOIN @Days d
LEFT JOIN #Employees nv ON nv.MaNhanVien=CONVERT(char(6),e.value)
OUTER APPLY (SELECT TOP(1) MaBoPhan,MaChucVu FROM dbo.NhanVienCongViec WITH (HOLDLOCK)
 WHERE MaNhanVien=CONVERT(char(6),e.value) AND IsActive=1 ORDER BY Id DESC) j
OUTER APPLY (SELECT TOP(1) MaCa,MaBoPhan FROM dbo.LichLamViecMau WITH (HOLDLOCK)
 WHERE MaMau=@MaMau AND IsActive=1 AND ThuTrongTuan=2+((DATEDIFF(day,CONVERT(date,'19000101'),d.Ngay)%7+7)%7) ORDER BY Id) m
LEFT JOIN dbo.CaLamViec c WITH (HOLDLOCK) ON c.MaCa=COALESCE(@MaCa,m.MaCa);
UPDATE r SET Message=CASE
 WHEN nv.MaNhanVien IS NULL THEN N'Nhan vien khong ton tai'
 WHEN nv.TrangThaiNhanVien<>@ActiveStatus OR nv.TrangThaiNhanVien IS NULL OR (nv.NgayNghiViec IS NOT NULL AND nv.NgayNghiViec <= CONVERT(date,GETDATE())) OR (nv.NgayNghiViec IS NOT NULL AND nv.NgayNghiViec<=r.NgayLamViec) THEN N'Nhan vien khong con hoat dong'
 WHEN r.MaBoPhan IS NULL OR NOT EXISTS (SELECT 1 FROM dbo.BoPhan WHERE MaBoPhan=r.MaBoPhan) OR (SELECT COUNT(*) FROM dbo.NhanVienCongViec WHERE MaNhanVien=r.MaNhanVien AND IsActive=1)<>1 THEN N'Cong viec nhan vien khong hop le'
 WHEN @MaBoPhan IS NOT NULL AND r.MaBoPhan<>@MaBoPhan THEN N'Nhan vien khong thuoc bo phan'
 WHEN @MaMau IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.LichLamViecMau WHERE MaMau=@MaMau AND IsActive=1 AND MaBoPhan IS NOT NULL AND MaBoPhan<>r.MaBoPhan) THEN N'Mau lich khong thuoc bo phan'
 WHEN r.MaCa IS NULL OR c.MaCa IS NULL THEN N'Ca lam viec khong ton tai'
 WHEN c.IsActive=0 THEN N'Ca lam viec da ngung su dung'
 WHEN c.LoaiHinhLamViec NOT IN ('1','C') THEN N'LoaiHinhLamViec khong hop le'
 WHEN c.MaBoPhan IS NOT NULL AND c.MaBoPhan<>r.MaBoPhan THEN N'Ca lam viec khong thuoc bo phan'
 WHEN r.ThoiGianBatDau IS NULL OR r.ThoiGianKetThuc IS NULL
    OR ((@GioBatDau IS NULL OR @GioKetThuc IS NULL) AND ((c.QuaNgay=0 AND c.GioKetThuc<c.GioBatDau) OR (c.QuaNgay=1 AND c.GioKetThuc>c.GioBatDau))) THEN N'Thoi gian ca khong hop le'
 ELSE NULL END
FROM #Rows r LEFT JOIN #Employees nv ON nv.MaNhanVien=r.MaNhanVien LEFT JOIN dbo.CaLamViec c ON c.MaCa=r.MaCa;
IF @UpdateId IS NOT NULL
BEGIN
 UPDATE r SET Message=CASE
 WHEN pc.Id IS NULL THEN N'Lich lam viec khong ton tai'
 WHEN pc.TrangThai='4' THEN N'Lich lam viec da khoa'
 WHEN pc.TrangThai NOT IN ('1','2') THEN N'Trang thai lich khong cho phep thao tac'
 WHEN pc.MaNhanVien<>r.MaNhanVien THEN N'Lich lam viec khong thuoc nhan vien'
 ELSE r.Message END
 FROM #Rows r LEFT JOIN dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK) ON pc.Id=@UpdateId AND pc.NgayLamViec=r.NgayLamViec;
END;
UPDATE r SET Message=N'Nhan vien da co lich trong ngay'
FROM #Rows r WHERE r.Message IS NULL AND EXISTS (
 SELECT 1 FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
 WHERE pc.MaNhanVien=r.MaNhanVien AND pc.NgayLamViec=r.NgayLamViec AND pc.TrangThai<>'5'
 AND (@UpdateId IS NULL OR pc.Id<>@UpdateId));
UPDATE r SET Message=N'Ca lam viec trung thoi gian'
FROM #Rows r WHERE r.Message IS NULL AND r.ThoiGianKetThuc>r.ThoiGianBatDau AND EXISTS (
 SELECT 1 FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
 WHERE pc.MaNhanVien=r.MaNhanVien AND pc.NgayLamViec >= DATEADD(day,-1,@TuNgay) AND pc.NgayLamViec < DATEADD(day,1,@DenNgay)
 AND pc.TrangThai<>'5' AND (@UpdateId IS NULL OR pc.Id<>@UpdateId)
 AND pc.ThoiGianKetThuc>pc.ThoiGianBatDau
 AND pc.ThoiGianBatDau < r.ThoiGianKetThuc
 AND pc.ThoiGianKetThuc > r.ThoiGianBatDau);
-- Materialize conflicts before updating either candidate, so both rows are rejected.
SELECT DISTINCT r.MaNhanVien,r.NgayLamViec INTO #BatchConflicts
FROM #Rows r JOIN #Rows other ON other.MaNhanVien=r.MaNhanVien AND other.NgayLamViec<>r.NgayLamViec
WHERE r.Message IS NULL AND other.Message IS NULL
 AND r.ThoiGianKetThuc>r.ThoiGianBatDau
 AND other.ThoiGianKetThuc>other.ThoiGianBatDau
 AND other.ThoiGianBatDau < r.ThoiGianKetThuc
 AND other.ThoiGianKetThuc > r.ThoiGianBatDau;
UPDATE r SET Message=N'Ca lam viec trung thoi gian'
FROM #Rows r JOIN #BatchConflicts conflict ON conflict.MaNhanVien=r.MaNhanVien AND conflict.NgayLamViec=r.NgayLamViec;
IF @UpdateId IS NOT NULL
BEGIN
 UPDATE pc SET MaCa=r.MaCa,MaBoPhan=r.MaBoPhan,MaChucVu=r.MaChucVu,ThoiGianBatDau=r.ThoiGianBatDau,
 ThoiGianKetThuc=r.ThoiGianKetThuc,ToanCa=@ToanCa,MaLoaiNghiPhep=@MaLoaiNghiPhep,
 GhiChu=@Note,UpdatedAt=SYSDATETIME(),UpdatedBy=@User
 FROM dbo.PhanCongCa pc JOIN #Rows r ON pc.Id=@UpdateId AND pc.NgayLamViec=r.NgayLamViec WHERE r.Message IS NULL;
 UPDATE #Rows SET Id=@UpdateId WHERE Message IS NULL;
END
ELSE
BEGIN
 UPDATE #Rows SET Id=NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence WHERE Message IS NULL;
 INSERT dbo.PhanCongCa (Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,TrangThai,NguonPhanCong,GhiChu,CreatedAt,CreatedBy,GioCongChuan,HeSoCa,IsLocked)
 SELECT Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,'2',@Source,@Note,SYSDATETIME(),@User,8.0,1.0,1
 FROM #Rows WHERE Message IS NULL;
END;
SELECT MaNhanVien,NgayLamViec,COALESCE(Message,N'') Message,Id FROM #Rows ORDER BY NgayLamViec,MaNhanVien;




