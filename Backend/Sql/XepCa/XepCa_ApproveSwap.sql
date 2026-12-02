DECLARE @Employee char(6),@Other char(6),@Old char(5),@New char(5),@Status char(1),@Created datetime2;
-- Read participant IDs before taking locks; re-read request under update lock later.
SELECT @Employee=MaNhanVienYeuCau,@Other=MaNhanVienDoi FROM dbo.YeuCauDoiCa WHERE Id=@Id AND NgayLamViec=@NgayLamViec;
IF @Employee IS NULL BEGIN SELECT 'Yeu cau doi ca khong ton tai'; RETURN; END;
SELECT MaNhanVien INTO #Employees FROM dbo.NhanVien WITH (UPDLOCK,HOLDLOCK)
WHERE MaNhanVien IN (@Employee,@Other) AND TrangThaiNhanVien=@ActiveStatus
AND (NgayNghiViec IS NULL OR (NgayNghiViec>CONVERT(date,GETDATE()) AND NgayNghiViec>@NgayLamViec));
SELECT @Status=TrangThai,@Old=MaCaCu,@New=MaCaMoi,@Created=CreatedAt FROM dbo.YeuCauDoiCa WITH (UPDLOCK,HOLDLOCK) WHERE Id=@Id AND NgayLamViec=@NgayLamViec;
IF @Status<>'1' BEGIN SELECT 'Yeu cau doi ca da duoc xu ly'; RETURN; END;
IF (SELECT COUNT(*) FROM #Employees)<>2 BEGIN SELECT 'Nhan vien khong con hoat dong'; RETURN; END;
IF EXISTS (SELECT 1 FROM #Employees e WHERE (SELECT COUNT(*) FROM dbo.NhanVienCongViec WITH (HOLDLOCK) WHERE MaNhanVien=e.MaNhanVien AND IsActive=1)<>1)
BEGIN SELECT 'Cong viec nhan vien khong hop le'; RETURN; END;
SELECT pc.Id,pc.MaNhanVien,pc.MaCa,pc.MaBoPhan,pc.TrangThai,pc.ThoiGianBatDau,pc.ThoiGianKetThuc,pc.UpdatedAt
INTO #Current FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
WHERE pc.MaNhanVien IN (@Employee,@Other) AND pc.NgayLamViec=@NgayLamViec AND pc.TrangThai<>'5';
IF (SELECT COUNT(*) FROM #Current)<>2 BEGIN SELECT 'Lich lam viec khong ton tai'; RETURN; END;
IF EXISTS (SELECT 1 FROM #Current WHERE TrangThai NOT IN ('2','3')) BEGIN SELECT 'Trang thai lich khong cho phep thao tac'; RETURN; END;
IF EXISTS (SELECT 1 FROM #Current WHERE (MaNhanVien=@Employee AND MaCa<>@Old) OR (MaNhanVien=@Other AND MaCa<>@New) OR UpdatedAt>@Created)
BEGIN SELECT 'Lich hien tai da thay doi'; RETURN; END;
SELECT target.Id,target.MaNhanVien,target.MaBoPhan,source.MaCa,source.ThoiGianBatDau,source.ThoiGianKetThuc
INTO #Candidates FROM #Current target JOIN #Current source ON source.MaNhanVien<>target.MaNhanVien;
IF EXISTS (SELECT 1 FROM #Candidates r LEFT JOIN dbo.CaLamViec c WITH (HOLDLOCK) ON c.MaCa=r.MaCa
 WHERE c.MaCa IS NULL OR c.IsActive=0 OR c.LoaiHinhLamViec NOT IN ('1','C') OR (c.MaBoPhan IS NOT NULL AND (r.MaBoPhan IS NULL OR c.MaBoPhan<>r.MaBoPhan)))
BEGIN SELECT 'Ca lam viec khong hop le'; RETURN; END;
IF EXISTS (SELECT 1 FROM #Candidates r JOIN dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK) ON pc.MaNhanVien=r.MaNhanVien
 WHERE pc.NgayLamViec >= DATEADD(day,-1,@NgayLamViec) AND pc.NgayLamViec < DATEADD(day,2,@NgayLamViec)
 AND pc.Id<>r.Id AND pc.TrangThai<>'5'
 AND pc.ThoiGianBatDau < r.ThoiGianKetThuc
 AND pc.ThoiGianKetThuc > r.ThoiGianBatDau)
BEGIN SELECT 'Ca lam viec trung thoi gian'; RETURN; END;
UPDATE pc SET MaCa=r.MaCa,ThoiGianBatDau=r.ThoiGianBatDau,ThoiGianKetThuc=r.ThoiGianKetThuc,
 NguonPhanCong='4',UpdatedAt=SYSDATETIME(),UpdatedBy=@User
FROM dbo.PhanCongCa pc JOIN #Candidates r ON r.Id=pc.Id WHERE pc.NgayLamViec=@NgayLamViec;
UPDATE dbo.YeuCauDoiCa SET TrangThai='2',NguoiDuyet=@Approver,NgayDuyet=SYSDATETIME(),UpdatedAt=SYSDATETIME(),UpdatedBy=@User
WHERE Id=@Id AND NgayLamViec=@NgayLamViec AND TrangThai='1';
SELECT CAST(NULL AS nvarchar(200));
