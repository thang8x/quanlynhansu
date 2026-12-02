-- Requester and audit actor come from JWT, never from input.
SELECT MaNhanVien INTO #Employees FROM dbo.NhanVien WITH (UPDLOCK,HOLDLOCK)
WHERE MaNhanVien IN (@Employee,@Other) AND TrangThaiNhanVien=@ActiveStatus
AND (NgayNghiViec IS NULL OR (NgayNghiViec>CONVERT(date,GETDATE()) AND NgayNghiViec>@NgayLamViec));
IF (SELECT COUNT(*) FROM #Employees)<>2 BEGIN SELECT 'Nhan vien khong con hoat dong'; RETURN; END;
IF EXISTS (SELECT 1 FROM #Employees e WHERE (SELECT COUNT(*) FROM dbo.NhanVienCongViec WITH (HOLDLOCK) WHERE MaNhanVien=e.MaNhanVien AND IsActive=1)<>1)
BEGIN SELECT 'Cong viec nhan vien khong hop le'; RETURN; END;
DECLARE @Old char(5),@OtherShift char(5),@Status char(1),@OtherStatus char(1);
SELECT @Old=MaCa,@Status=TrangThai FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK) WHERE MaNhanVien=@Employee AND NgayLamViec=@NgayLamViec AND TrangThai<>'5';
SELECT @OtherShift=MaCa,@OtherStatus=TrangThai FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK) WHERE MaNhanVien=@Other AND NgayLamViec=@NgayLamViec AND TrangThai<>'5';
IF @Status IS NULL OR @OtherStatus IS NULL BEGIN SELECT 'Lich lam viec khong ton tai'; RETURN; END;
IF @Status NOT IN ('2','3') OR @OtherStatus NOT IN ('2','3') BEGIN SELECT 'Trang thai lich khong cho phep thao tac'; RETURN; END;
IF @OtherShift<>@NewShift OR @Old=@NewShift BEGIN SELECT 'Ca doi khong khop lich hien tai'; RETURN; END;
IF NOT EXISTS (SELECT 1 FROM dbo.CaLamViec WITH (HOLDLOCK) WHERE MaCa=@NewShift AND IsActive=1 AND LoaiHinhLamViec IN ('1','C'))
BEGIN SELECT 'Ca lam viec khong hop le'; RETURN; END;
IF EXISTS (SELECT 1 FROM dbo.YeuCauDoiCa WITH (UPDLOCK,HOLDLOCK) WHERE NgayLamViec=@NgayLamViec AND TrangThai='1'
 AND (MaNhanVienYeuCau IN (@Employee,@Other) OR MaNhanVienDoi IN (@Employee,@Other)))
BEGIN SELECT 'Nhan vien da co yeu cau doi ca cho duyet'; RETURN; END;
INSERT dbo.YeuCauDoiCa (Id,NgayLamViec,NgayLamViecCu,MaNhanVienYeuCau,MaNhanVienDoi,MaCaCu,MaCaMoi,LyDo,TrangThai,CreatedAt,CreatedBy)
VALUES (NEXT VALUE FOR dbo.XepCa_YeuCauDoiCaSequence,@NgayLamViec,@NgayLamViec,@Employee,@Other,@Old,@NewShift,@Reason,'1',SYSDATETIME(),@User);
SELECT CAST(NULL AS nvarchar(200));
