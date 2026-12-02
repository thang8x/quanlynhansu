-- Caller owns the transaction. Single employee, single date, single INSERT.
-- Serialize assignments for this employee before counting the weekly work days.
DECLARE @EmployeeStatus char(1), @LeavingDate date;
SELECT @EmployeeStatus=TrangThaiNhanVien,@LeavingDate=NgayNghiViec
FROM dbo.NhanVien WITH (UPDLOCK,HOLDLOCK) WHERE MaNhanVien=@MaNhanVien;
IF @EmployeeStatus IS NULL OR @EmployeeStatus<>@ActiveStatus
   OR @LeavingDate<=CONVERT(date,GETDATE()) OR @LeavingDate<=@NgayLamViec
    THROW 51000,N'Nhan vien khong con hoat dong',1;
IF (SELECT COUNT(*) FROM dbo.NhanVienCongViec WITH (HOLDLOCK)
    WHERE MaNhanVien=@MaNhanVien AND IsActive=1)<>1
    THROW 51000,N'Cong viec nhan vien khong hop le',1;
DECLARE @EmployeeDepartment char(2), @EmployeePosition char(4);
SELECT @EmployeeDepartment=MaBoPhan,@EmployeePosition=MaChucVu
FROM dbo.NhanVienCongViec WITH (HOLDLOCK) WHERE MaNhanVien=@MaNhanVien AND IsActive=1;
SET @MaBoPhan=COALESCE(@MaBoPhan,@EmployeeDepartment);
SET @MaChucVu=COALESCE(@MaChucVu,@EmployeePosition);
IF @MaBoPhan IS NULL OR @MaBoPhan<>@EmployeeDepartment
    THROW 51000,N'Nhan vien khong thuoc bo phan',1;
-- Keep the department locked while checking staffing and inserting.
DECLARE @DepartmentExists char(2);
SELECT @DepartmentExists=MaBoPhan FROM dbo.BoPhan WITH (UPDLOCK,HOLDLOCK) WHERE MaBoPhan=@MaBoPhan;
IF @DepartmentExists IS NULL THROW 51000,N'Bo phan khong ton tai',1;
IF @MaChucVu IS NOT NULL AND NOT EXISTS(SELECT 1 FROM dbo.ChucVu WITH (HOLDLOCK) WHERE MaChucVu=@MaChucVu)
    THROW 51000,N'Chuc vu khong ton tai',1;
IF NOT EXISTS(SELECT 1 FROM dbo.CaLamViec WITH (HOLDLOCK)
              WHERE MaCa=@MaCa AND IsActive=1 AND LoaiHinhLamViec IN ('1','C')
                AND (MaBoPhan IS NULL OR MaBoPhan=@MaBoPhan))
    THROW 51000,N'Ca lam viec khong hop le',1;
DECLARE @Start datetime=DATEADD(second,DATEDIFF(second,CONVERT(time,'00:00'),@GioBatDau),CONVERT(datetime,@NgayLamViec));
DECLARE @End datetime=DATEADD(second,DATEDIFF(second,CONVERT(time,'00:00'),@GioKetThuc),
                            DATEADD(day,CASE WHEN @GioKetThuc<@GioBatDau THEN 1 ELSE 0 END,CONVERT(datetime,@NgayLamViec)));
IF EXISTS(SELECT 1 FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK)
          WHERE MaNhanVien=@MaNhanVien AND NgayLamViec=@NgayLamViec AND TrangThai<>'5')
    THROW 51000,N'Nhan vien da co lich trong ngay',1;
IF EXISTS(SELECT 1 FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK)
          WHERE TrangThai<>'5' AND MaNhanVien=@MaNhanVien
            AND ThoiGianKetThuc>ThoiGianBatDau AND @End>@Start
            AND ThoiGianBatDau<@End AND ThoiGianKetThuc>@Start)
    THROW 51000,N'Ca lam viec trung thoi gian',1;
DECLARE @WeekStart date=DATEADD(day,-((DATEDIFF(day,CONVERT(date,'19000101',112),@NgayLamViec)%7+7)%7),@NgayLamViec);
IF (SELECT COUNT(DISTINCT NgayLamViec) FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK)
    WHERE MaNhanVien=@MaNhanVien
      AND TrangThai<>'5' AND MaCa<>'DO000' AND ThoiGianKetThuc>ThoiGianBatDau
      AND NgayLamViec>=@WeekStart AND NgayLamViec<DATEADD(day,7,@WeekStart))>=6
    THROW 51000,'XEPCA_ROTATION_WEEK_LIMIT',1;
-- Exact date overrides the recurring weekday configuration (Sunday=0, matching rotation).
DECLARE @Weekday int=(DATEDIFF(day,CONVERT(date,'19000107',112),@NgayLamViec)%7+7)%7;
DECLARE @DemandCount int,@Maximum int;
SELECT @DemandCount=COUNT(*),@Maximum=MAX(SoLuongToiDa)
FROM dbo.NhuCauDinhBien WITH (HOLDLOCK)
WHERE MaPhongBan=@MaBoPhan AND MaCa=@MaCa AND NgayApDung=@NgayLamViec;
IF @DemandCount=0
    SELECT @DemandCount=COUNT(*),@Maximum=MAX(SoLuongToiDa)
    FROM dbo.NhuCauDinhBien WITH (HOLDLOCK)
    WHERE MaPhongBan=@MaBoPhan AND MaCa=@MaCa AND NgayApDung IS NULL AND ThuTrongTuan=@Weekday;
IF @DemandCount>1 THROW 51000,'XEPCA_ROTATION_DUPLICATE_DEMAND',1;
IF EXISTS(SELECT 1 FROM dbo.NhuCauDinhBien WITH (HOLDLOCK)
          WHERE MaPhongBan=@MaBoPhan AND MaCa=@MaCa
            AND (NgayApDung=@NgayLamViec OR (NgayApDung IS NULL AND ThuTrongTuan=@Weekday))
            AND (SoLuongToiThieu<0 OR SoLuongToiDa<SoLuongToiThieu))
    THROW 51000,'XEPCA_ROTATION_INVALID_DEMAND',1;
DECLARE @Count int;
SELECT @Count=COUNT(DISTINCT MaNhanVien)
FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK)
WHERE MaBoPhan=@MaBoPhan AND MaCa=@MaCa AND NgayLamViec=@NgayLamViec
  AND TrangThai<>'5' AND MaCa<>'DO000' AND ThoiGianKetThuc>ThoiGianBatDau;
DECLARE @Status char(1)='1';
IF @Maximum IS NOT NULL AND @Count>=@Maximum SET @Status='2';
DECLARE @Id bigint=NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence;
INSERT dbo.PhanCongCa
    (Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,
     IsLocked,HeSoCa,ToanCa,GioCongChuan,TrangThai,NguonPhanCong,GhiChu,CreatedAt,CreatedBy)
VALUES
    (@Id,@NgayLamViec,@MaNhanVien,@MaCa,@MaBoPhan,@MaChucVu,@Start,@End,
     1,1,1,8,@Status,'M',@Note,SYSDATETIME(),@User);
SELECT @Id;
