-- Execute in the caller's transaction. One round trip and one set-based insert for all supplied rows.
CREATE TABLE #Rows
(
    RowNo int NOT NULL PRIMARY KEY,
    NgayLamViec date NOT NULL,
    MaNhanVien char(6) NOT NULL,
    MaCa char(5) NOT NULL,
    MaBoPhan char(2) NULL,
    MaChucVu char(4) NULL,
    ThoiGianBatDau datetime2(0) NOT NULL,
    ThoiGianKetThuc datetime2(0) NOT NULL,
    TrangThai char(1) NOT NULL,
    NguonPhanCong char(1) NOT NULL,
    GhiChu nvarchar(500) NULL,
    Message nvarchar(200) NULL,
    Id bigint NULL
);
INSERT #Rows (RowNo,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,TrangThai,NguonPhanCong,GhiChu)
SELECT CONVERT(int,j.[key]), r.NgayLamViec, LTRIM(RTRIM(r.MaNhanVien)), LTRIM(RTRIM(r.MaCa)),
       NULLIF(LTRIM(RTRIM(r.MaBoPhan)),''), NULLIF(LTRIM(RTRIM(r.MaChucVu)),''),
       r.ThoiGianBatDau, r.ThoiGianKetThuc,
       LTRIM(RTRIM(r.TrangThai)), LTRIM(RTRIM(r.NguonPhanCong)), r.GhiChu
FROM OPENJSON(@Assignments) j
CROSS APPLY OPENJSON(j.value) WITH
(
    NgayLamViec date '$.NgayLamViec',
    MaNhanVien varchar(6) '$.MaNhanVien',
    MaCa varchar(5) '$.MaCa',
    MaBoPhan varchar(2) '$.MaBoPhan',
    MaChucVu varchar(4) '$.MaChucVu',
    ThoiGianBatDau datetime2(0) '$.ThoiGianBatDau',
    ThoiGianKetThuc datetime2(0) '$.ThoiGianKetThuc',
    TrangThai varchar(1) '$.TrangThai',
    NguonPhanCong varchar(1) '$.NguonPhanCong',
    GhiChu nvarchar(500) '$.GhiChu'
) r;

-- Keep the same lock ordering as assignment and swap approval.
SELECT nv.MaNhanVien,nv.TrangThaiNhanVien,nv.NgayNghiViec INTO #Employees
FROM dbo.NhanVien nv WITH (UPDLOCK,HOLDLOCK)
WHERE EXISTS (SELECT 1 FROM #Rows r WHERE r.MaNhanVien=nv.MaNhanVien);

UPDATE r SET Message=CASE
    WHEN nv.MaNhanVien IS NULL THEN N'Nhan vien khong ton tai'
    WHEN nv.TrangThaiNhanVien<>@ActiveStatus OR nv.TrangThaiNhanVien IS NULL
         OR (nv.NgayNghiViec IS NOT NULL AND nv.NgayNghiViec<=CONVERT(date,GETDATE()))
         OR (nv.NgayNghiViec IS NOT NULL AND nv.NgayNghiViec<=r.NgayLamViec) THEN N'Nhan vien khong con hoat dong'
    WHEN j.MaBoPhan IS NULL OR (SELECT COUNT(*) FROM dbo.NhanVienCongViec WHERE MaNhanVien=r.MaNhanVien AND IsActive=1)<>1
         OR NOT EXISTS (SELECT 1 FROM dbo.BoPhan b WHERE b.MaBoPhan=j.MaBoPhan) THEN N'Cong viec nhan vien khong hop le'
    WHEN r.MaBoPhan IS NOT NULL AND r.MaBoPhan<>j.MaBoPhan THEN N'Cong viec nhan vien khong hop le'
    WHEN r.MaChucVu IS NOT NULL AND r.MaChucVu<>j.MaChucVu THEN N'Cong viec nhan vien khong hop le'
    WHEN r.MaCa IS NULL OR c.MaCa IS NULL THEN N'Ca lam viec khong ton tai'
    WHEN c.IsActive=0 THEN N'Ca lam viec da ngung su dung'
    WHEN c.LoaiHinhLamViec NOT IN ('1','C') THEN N'LoaiHinhLamViec khong hop le'
    WHEN c.MaBoPhan IS NOT NULL AND c.MaBoPhan<>j.MaBoPhan THEN N'Ca lam viec khong thuoc bo phan'
    WHEN r.TrangThai<>'2' OR r.NguonPhanCong NOT IN ('1','2','3','4') THEN N'Du lieu xep ca khong hop le'
    WHEN r.ThoiGianKetThuc<r.ThoiGianBatDau THEN N'Thoi gian ca khong hop le'
    ELSE NULL END,
    MaBoPhan=COALESCE(r.MaBoPhan,j.MaBoPhan), MaChucVu=COALESCE(r.MaChucVu,j.MaChucVu)
FROM #Rows r
LEFT JOIN #Employees nv ON nv.MaNhanVien=r.MaNhanVien
OUTER APPLY (SELECT TOP(1) MaBoPhan,MaChucVu FROM dbo.NhanVienCongViec WITH (HOLDLOCK)
             WHERE MaNhanVien=r.MaNhanVien AND IsActive=1 ORDER BY Id DESC) j
LEFT JOIN dbo.CaLamViec c WITH (HOLDLOCK) ON c.MaCa=r.MaCa;

UPDATE r SET Message=N'Nhan vien da co lich trong ngay'
FROM #Rows r
WHERE r.Message IS NULL AND
(
    EXISTS (SELECT 1 FROM #Rows other WHERE other.RowNo<>r.RowNo AND other.MaNhanVien=r.MaNhanVien AND other.NgayLamViec=r.NgayLamViec)
    OR EXISTS (SELECT 1 FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
               WHERE pc.MaNhanVien=r.MaNhanVien AND pc.NgayLamViec=r.NgayLamViec AND pc.TrangThai<>'5')
);

UPDATE r SET Message=N'Ca lam viec trung thoi gian'
FROM #Rows r
WHERE r.Message IS NULL AND EXISTS
(
    SELECT 1 FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
    WHERE pc.MaNhanVien=r.MaNhanVien AND pc.NgayLamViec>=DATEADD(day,-1,r.NgayLamViec) AND pc.NgayLamViec<=DATEADD(day,1,r.NgayLamViec)
      AND pc.TrangThai<>'5'
      AND pc.ThoiGianBatDau
          < r.ThoiGianKetThuc
      AND pc.ThoiGianKetThuc
          > r.ThoiGianBatDau
);

SELECT r.RowNo RowNo1,other.RowNo RowNo2 INTO #BatchConflicts
FROM #Rows r JOIN #Rows other ON other.RowNo>r.RowNo AND other.MaNhanVien=r.MaNhanVien
WHERE r.Message IS NULL AND other.Message IS NULL
  AND other.ThoiGianBatDau
      < r.ThoiGianKetThuc
  AND other.ThoiGianKetThuc
      > r.ThoiGianBatDau;
UPDATE r SET Message=N'Ca lam viec trung thoi gian'
FROM #Rows r JOIN #BatchConflicts conflict ON conflict.RowNo1=r.RowNo;
UPDATE other SET Message=N'Ca lam viec trung thoi gian'
FROM #BatchConflicts conflict JOIN #Rows other ON other.RowNo=conflict.RowNo2;

UPDATE #Rows SET Id=NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence WHERE Message IS NULL;
INSERT dbo.PhanCongCa (Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,TrangThai,NguonPhanCong,GhiChu,CreatedAt,CreatedBy,GioCongChuan,HeSoCa,IsLocked)
SELECT Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,TrangThai,NguonPhanCong,GhiChu,SYSDATETIME(),@User,8.0,1.0,1
FROM #Rows WHERE Message IS NULL;

SELECT MaNhanVien,NgayLamViec,COALESCE(Message,N'') Message,Id FROM #Rows ORDER BY NgayLamViec,MaNhanVien,RowNo;
