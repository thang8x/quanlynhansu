-- Source @Source is supplied by the caller; device attendance imports use M (A is manual)
SET NOCOUNT ON;
-- The caller owns the transaction and commits only after reading the counts.
IF @@TRANCOUNT = 0 THROW 50001, 'Attendance insert requires a transaction.', 1;

DROP TABLE IF EXISTS #AttendanceInput;
DROP TABLE IF EXISTS #AttendanceCandidates;
DROP TABLE IF EXISTS #AttendanceInserted;

SELECT RowNumber,DeviceId,DeviceUserId,Timestamp,EventCode,DeduplicationKey
INTO #AttendanceInput
FROM OPENJSON(@Rows)
WITH (RowNumber int,DeviceId int,DeviceUserId varchar(6),Timestamp datetime2(0),
      EventCode char(1),DeduplicationKey char(64));

DECLARE @Total int = (SELECT COUNT(*) FROM #AttendanceInput);
;WITH Ranked AS (
    SELECT *,ROW_NUMBER() OVER (PARTITION BY DeduplicationKey ORDER BY RowNumber) AS Position
    FROM #AttendanceInput
)
SELECT r.DeviceId,r.DeviceUserId,r.Timestamp,r.EventCode,
    CASE WHEN COUNT(DISTINCT TRIM(n.MaNhanVien) COLLATE Latin1_General_100_CI_AS)=1
              AND LEN(MIN(TRIM(n.MaNhanVien) COLLATE Latin1_General_100_CI_AS)) BETWEEN 1 AND 6
         THEN MIN(TRIM(n.MaNhanVien) COLLATE Latin1_General_100_CI_AS) END AS MaNhanVien
INTO #AttendanceCandidates
FROM Ranked r
LEFT JOIN dbo.NhanVienMaChamCong n
    ON n.MaThietBi=r.DeviceId AND n.MaNguoiDungMay=r.DeviceUserId
    AND n.TuNgay<=CAST(r.Timestamp AS date)
    AND (n.DenNgay IS NULL OR n.DenNgay>=CAST(r.Timestamp AS date))
WHERE r.Position=1
GROUP BY r.DeduplicationKey,r.DeviceId,r.DeviceUserId,r.Timestamp,r.EventCode
OPTION (RECOMPILE);

CREATE CLUSTERED INDEX IX_AttendanceCandidates
ON #AttendanceCandidates(DeviceId,DeviceUserId,Timestamp,EventCode);

-- Serialize compare + insert, including imports from other connections.
-- Variable assignment avoids emitting an intermediate result set.
DECLARE @LockId bigint;
SELECT TOP (1) @LockId=Id FROM dbo.DuLieuChamCongGoc WITH (TABLOCKX,HOLDLOCK);

CREATE TABLE #AttendanceInserted (MaNhanVien varchar(6) NULL);
INSERT dbo.DuLieuChamCongGoc
    (ThoiGianQuet,MaThietBi,MaNguoiDungMay,MaNhanVien,Nguon,LoaiSuKien,
     MaSuKienNguon,MaYeuCauBoSung,LyDo,CreatedBy,CreatedAt,DotDongBoId)
OUTPUT inserted.MaNhanVien INTO #AttendanceInserted(MaNhanVien)
SELECT r.Timestamp,r.DeviceId,r.DeviceUserId,r.MaNhanVien,@Source,r.EventCode,
       @SourceEvent,'','',@Actor,@Now,NULL
FROM #AttendanceCandidates r
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.DuLieuChamCongGoc p
    WHERE p.MaThietBi=r.DeviceId AND p.MaNguoiDungMay=r.DeviceUserId
      AND p.ThoiGianQuet=r.Timestamp AND p.LoaiSuKien=r.EventCode
)
OPTION (RECOMPILE);

SELECT COUNT(*) AS SoBanGhiMoi,
       @Total-COUNT(*) AS SoBanGhiTrung,
       COALESCE(SUM(CASE WHEN MaNhanVien IS NULL THEN 1 ELSE 0 END),0) AS SoBanGhiChuaMapping
FROM #AttendanceInserted;

DROP TABLE #AttendanceInserted;
DROP TABLE #AttendanceCandidates;
DROP TABLE #AttendanceInput;
