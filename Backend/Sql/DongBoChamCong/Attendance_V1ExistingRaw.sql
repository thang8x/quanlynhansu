-- Materialize input so SQL Server has real row counts and column statistics.
-- OPENJSON alone uses a fixed cardinality estimate and can repeatedly scan raw history.
DROP TABLE IF EXISTS #AttendanceV1Keys;
SELECT DeviceId,DeviceUserId,Timestamp,EventCode,DeduplicationKey
INTO #AttendanceV1Keys
FROM OPENJSON(@Rows)
WITH (DeviceId int,DeviceUserId varchar(6),Timestamp datetime2(0),EventCode char(1),DeduplicationKey char(64));

CREATE CLUSTERED INDEX IX_AttendanceV1Keys
ON #AttendanceV1Keys(DeviceId,DeviceUserId,Timestamp,EventCode);

SELECT r.DeduplicationKey
FROM #AttendanceV1Keys r
WHERE EXISTS (
    SELECT 1 FROM dbo.DuLieuChamCongGoc p WITH (UPDLOCK,HOLDLOCK)
    WHERE p.MaThietBi=r.DeviceId AND p.MaNguoiDungMay=r.DeviceUserId
      AND p.ThoiGianQuet=r.Timestamp AND p.LoaiSuKien=r.EventCode
)
OPTION (RECOMPILE);

DROP TABLE #AttendanceV1Keys;
