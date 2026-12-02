SET NOCOUNT ON;
CREATE INDEX IX_ManualRows_Id ON #ManualAssignmentRows(Id);
CREATE INDEX IX_ManualRows_EmployeeDate ON #ManualAssignmentRows(MaNhanVien,NgayLamViec)
    INCLUDE(ThoiGianBatDau,ThoiGianKetThuc);
-- The caller owns one transaction for staging, validation and both writes.
-- Match the employee-first lock ordering used by other assignment paths.
INSERT #ManualEmployees(MaNhanVien)
SELECT nv.MaNhanVien
FROM dbo.NhanVien nv WITH (UPDLOCK, HOLDLOCK)
WHERE EXISTS (SELECT 1 FROM #ManualAssignmentRows r WHERE r.MaNhanVien=nv.MaNhanVien);

IF EXISTS
(
    SELECT 1 FROM #ManualAssignmentRows r
    WHERE NOT EXISTS (SELECT 1 FROM #ManualEmployees e WHERE e.MaNhanVien=r.MaNhanVien)
       OR NOT EXISTS (SELECT 1 FROM dbo.CaLamViec c WITH (HOLDLOCK) WHERE c.MaCa=r.MaCa)
       OR (r.MaBoPhan IS NOT NULL AND NOT EXISTS
           (SELECT 1 FROM dbo.BoPhan b WITH (HOLDLOCK) WHERE b.MaBoPhan=r.MaBoPhan))
       OR (r.MaChucVu IS NOT NULL AND NOT EXISTS
           (SELECT 1 FROM dbo.ChucVu c WITH (HOLDLOCK) WHERE c.MaChucVu=r.MaChucVu))
)
    THROW 51000, @InvalidReference, 1;

INSERT #ManualExisting(RowNo,Id,NgayLamViec,MaNhanVien,TrangThai)
SELECT r.RowNo, pc.Id, pc.NgayLamViec, pc.MaNhanVien, pc.TrangThai
FROM #ManualAssignmentRows r
JOIN dbo.PhanCongCa pc WITH (UPDLOCK, HOLDLOCK) ON pc.Id=r.Id;

DECLARE @RequestedUpdates int=(SELECT COUNT(*) FROM #ManualAssignmentRows WHERE Id IS NOT NULL);
DECLARE @FoundUpdates int=(SELECT COUNT(DISTINCT RowNo) FROM #ManualExisting);
IF @FoundUpdates<@RequestedUpdates
    THROW 51000, @NotFound, 1;
-- A partitioned table can have the same Id on different dates. Never update both silently.
IF (SELECT COUNT(*) FROM #ManualExisting)>@RequestedUpdates
    THROW 51000, @AmbiguousId, 1;
IF EXISTS (SELECT 1 FROM #ManualExisting e JOIN #ManualAssignmentRows r ON r.RowNo=e.RowNo
           WHERE e.MaNhanVien<>r.MaNhanVien)
    THROW 51000, @EmployeeMismatch, 1;
IF EXISTS (SELECT 1 FROM #ManualExisting WHERE TrangThai NOT IN ('1','2'))
    THROW 51000, @NotEditable, 1;

IF EXISTS (SELECT MaNhanVien,NgayLamViec FROM #ManualAssignmentRows
           GROUP BY MaNhanVien,NgayLamViec HAVING COUNT(*)>1)
    THROW 51000, @Duplicate, 1;
-- Validate the final batch state: rows being updated no longer occupy their old dates/times.
IF EXISTS
(
    SELECT 1 FROM #ManualAssignmentRows r
    JOIN dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
      ON pc.MaNhanVien=r.MaNhanVien AND pc.NgayLamViec=r.NgayLamViec AND pc.TrangThai<>@Cancelled
    WHERE NOT EXISTS (SELECT 1 FROM #ManualExisting e WHERE e.Id=pc.Id AND e.NgayLamViec=pc.NgayLamViec)
)
    THROW 51000, @Duplicate, 1;
IF EXISTS
(
    SELECT 1 FROM #ManualAssignmentRows a JOIN #ManualAssignmentRows b
      ON a.RowNo<b.RowNo AND a.MaNhanVien=b.MaNhanVien
    WHERE a.ThoiGianKetThuc>a.ThoiGianBatDau AND b.ThoiGianKetThuc>b.ThoiGianBatDau
      AND a.ThoiGianBatDau<b.ThoiGianKetThuc AND a.ThoiGianKetThuc>b.ThoiGianBatDau
)
OR EXISTS
(
    SELECT 1 FROM #ManualAssignmentRows r
    JOIN dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
      ON pc.MaNhanVien=r.MaNhanVien AND pc.TrangThai<>@Cancelled
     AND pc.ThoiGianBatDau<r.ThoiGianKetThuc AND pc.ThoiGianKetThuc>r.ThoiGianBatDau
    WHERE r.ThoiGianKetThuc>r.ThoiGianBatDau AND pc.ThoiGianKetThuc>pc.ThoiGianBatDau
      AND NOT EXISTS (SELECT 1 FROM #ManualExisting e WHERE e.Id=pc.Id AND e.NgayLamViec=pc.NgayLamViec)
)
    THROW 51000, @Overlap, 1;

UPDATE pc
SET NgayLamViec=r.NgayLamViec, MaCa=r.MaCa, MaBoPhan=r.MaBoPhan, MaChucVu=r.MaChucVu,
    ThoiGianBatDau=r.ThoiGianBatDau, ThoiGianKetThuc=r.ThoiGianKetThuc,
    GioCongChuan=@Hours, HeSoCa=@Factor, TrangThai=@Status, NguonPhanCong=@Source,
    UpdatedAt=@Now, UpdatedBy=@User
FROM dbo.PhanCongCa pc
JOIN #ManualExisting e ON e.Id=pc.Id AND e.NgayLamViec=pc.NgayLamViec
JOIN #ManualAssignmentRows r ON r.RowNo=e.RowNo;
IF @@ROWCOUNT<>(SELECT COUNT(*) FROM #ManualExisting)
    THROW 51000, @SaveFailed, 1;
INSERT #ManualResult
SELECT r.RowNo,pc.Id,pc.NgayLamViec,pc.MaNhanVien,pc.MaCa,@Update
FROM #ManualAssignmentRows r JOIN #ManualExisting e ON e.RowNo=r.RowNo
JOIN dbo.PhanCongCa pc ON pc.Id=e.Id AND pc.NgayLamViec=r.NgayLamViec;

-- Keep input Id nullable for classifying operations; allocate from the shared sequence.
INSERT #ManualNewIds(RowNo,Id)
SELECT RowNo, NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence OVER (ORDER BY RowNo)
FROM #ManualAssignmentRows WHERE Id IS NULL;
INSERT dbo.PhanCongCa
    (Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,
     GioCongChuan,HeSoCa,TrangThai,NguonPhanCong,ToanCa,IsLocked,CreatedAt,CreatedBy)
SELECT n.Id,r.NgayLamViec,r.MaNhanVien,r.MaCa,r.MaBoPhan,r.MaChucVu,r.ThoiGianBatDau,r.ThoiGianKetThuc,
       @Hours,@Factor,@Status,@Source,@FullShift,@FixedSchedule,@Now,@User
FROM #ManualAssignmentRows r JOIN #ManualNewIds n ON n.RowNo=r.RowNo;
IF @@ROWCOUNT<>(SELECT COUNT(*) FROM #ManualNewIds)
    THROW 51000, @SaveFailed, 1;
INSERT #ManualResult
SELECT r.RowNo,n.Id,r.NgayLamViec,r.MaNhanVien,r.MaCa,@Insert
FROM #ManualAssignmentRows r JOIN #ManualNewIds n ON n.RowNo=r.RowNo;
IF (SELECT COUNT(*) FROM #ManualResult)<>(SELECT COUNT(*) FROM #ManualAssignmentRows)
    THROW 51000, @SaveFailed, 1;
SELECT ViTri,Id,NgayLamViec,RTRIM(MaNhanVien) MaNhanVien,RTRIM(MaCa) MaCa,ThaoTac
FROM #ManualResult ORDER BY ViTri;
