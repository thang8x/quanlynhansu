-- Caller owns the transaction; no deletion or overwrite of existing schedules.
SELECT IDENTITY(int,1,1) RowNo,j.NgayLamViec,j.MaNhanVien,j.MaNhanVienThaThe,j.MaCa,j.MaChucVu,
       j.ThoiGianBatDau,j.ThoiGianKetThuc,
       j.MaNhanVien MaNhanVienLamViec,
       CAST(NULL AS bigint) Id
INTO #RotationRows
FROM OPENJSON(@Rows) WITH
(
    NgayLamViec date '$.NgayLamViec', MaNhanVien char(6) '$.MaNhanVien',
    MaNhanVienThaThe char(6) '$.MaNhanVienThaThe', MaCa char(5) '$.MaCa',
    MaChucVu char(4) '$.MaChucVu', ThoiGianBatDau datetime '$.ThoiGianBatDau',
    ThoiGianKetThuc datetime '$.ThoiGianKetThuc'
) j;
IF EXISTS(SELECT 1 FROM #RotationRows WHERE NgayLamViec IS NULL OR MaNhanVien IS NULL OR MaCa IS NULL
          OR ThoiGianBatDau IS NULL OR ThoiGianKetThuc IS NULL
          OR (MaCa<>'DO000' AND ThoiGianKetThuc<=ThoiGianBatDau)
          OR (MaCa='DO000' AND (ThoiGianBatDau<>CONVERT(datetime,NgayLamViec)
                               OR ThoiGianKetThuc<>CONVERT(datetime,NgayLamViec))))
    THROW 51000,'XEPCA_ROTATION_INVALID_ROWS',1;
IF EXISTS(SELECT 1 FROM #RotationRows GROUP BY MaNhanVien,NgayLamViec HAVING COUNT(*)>1)
    THROW 51000,'XEPCA_ROTATION_DUPLICATE_ASSIGNMENT',1;
DECLARE @WeekStart date=(SELECT MIN(NgayLamViec) FROM #RotationRows);
SET @WeekStart=DATEADD(day,-((DATEDIFF(day,CONVERT(date,'19000101',112),@WeekStart)%7+7)%7),@WeekStart);
IF EXISTS
(
    SELECT 1 FROM #RotationRows r WHERE r.MaCa<>'DO000'
    GROUP BY r.MaNhanVien
    HAVING COUNT(*) + (SELECT COUNT(DISTINCT pc.NgayLamViec) FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
                      WHERE pc.MaNhanVien=r.MaNhanVien AND pc.TrangThai<>'5' AND pc.MaCa<>'DO000'
                        AND pc.ThoiGianKetThuc>pc.ThoiGianBatDau
                        AND pc.NgayLamViec>=@WeekStart AND pc.NgayLamViec<DATEADD(day,7,@WeekStart))>6
)
    THROW 51000,'XEPCA_ROTATION_WEEK_LIMIT',1;
IF EXISTS(SELECT 1 FROM #RotationRows a JOIN #RotationRows b
          ON a.RowNo<b.RowNo AND a.MaNhanVien=b.MaNhanVien AND a.MaCa<>'DO000' AND b.MaCa<>'DO000'
          AND a.ThoiGianBatDau<DATEADD(minute,60,b.ThoiGianKetThuc)
          AND a.ThoiGianKetThuc>DATEADD(minute,-60,b.ThoiGianBatDau))
    THROW 51000,'XEPCA_ROTATION_REST_CONFLICT',1;
IF EXISTS(SELECT 1 FROM #RotationRows r JOIN dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
          ON pc.TrangThai<>'5' AND pc.MaNhanVien=r.MaNhanVien
          AND (pc.NgayLamViec=r.NgayLamViec
               OR (r.MaCa<>'DO000' AND pc.MaCa<>'DO000' AND pc.ThoiGianKetThuc>pc.ThoiGianBatDau
                   AND pc.ThoiGianBatDau<DATEADD(minute,60,r.ThoiGianKetThuc)
                   AND pc.ThoiGianKetThuc>DATEADD(minute,-60,r.ThoiGianBatDau))))
    THROW 51000,'XEPCA_ROTATION_EXISTING_CONFLICT',1;
UPDATE #RotationRows SET Id=NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence;
INSERT dbo.PhanCongCa
    (Id,NgayLamViec,MaNhanVien,MaNhanVienThaThe,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,
     GioCongChuan,HeSoCa,TrangThai,NguonPhanCong,ToanCa,IsLocked,CreatedAt,CreatedBy)
SELECT Id,NgayLamViec,MaNhanVien,MaNhanVienThaThe,MaCa,@MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,
       CASE WHEN MaCa='DO000' THEN 0.0 ELSE 8.0 END,1.0,'1','A',0,1,SYSDATETIME(),@User
FROM #RotationRows;
SELECT Id,NgayLamViec,RTRIM(MaNhanVien) MaNhanVien,
       NULLIF(RTRIM(MaNhanVienThaThe),'') MaNhanVienThaThe,RTRIM(MaCa) MaCa,
       RTRIM(@MaBoPhan) MaBoPhan,NULLIF(RTRIM(MaChucVu),'') MaChucVu,
       ThoiGianBatDau,ThoiGianKetThuc,CAST(CASE WHEN MaCa='DO000' THEN 0.0 ELSE 8.0 END AS numeric(5,2)) GioCongChuan,CAST(1.0 AS numeric(3,2)) HeSoCa,
       'A' TrangThai,'A' NguonPhanCong,CAST(1 AS bit) IsLocked
FROM #RotationRows ORDER BY NgayLamViec,MaCa,MaNhanVien;
