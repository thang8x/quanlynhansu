-- Run with sqlcmd -v Execute=1 to persist; Execute=0 validates and rolls back.

USE [HRMS];
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @Execute BIT = $(Execute);
DECLARE @ExpectedServer SYSNAME = N'DESKTOP-PSCJ6AP\SQLEXPRESS';
DECLARE @FromDate DATE = '20261101';
DECLARE @ToDate DATE = '20261201';
DECLARE @FixtureActor NVARCHAR(100) = N'ATT_NOV26';
DECLARE @LockResult INT;

IF DB_NAME() <> N'HRMS'
   OR CONVERT(NVARCHAR(128), SERVERPROPERTY('ServerName')) <> @ExpectedServer
    THROW 52500, N'Target mismatch: this dataset is allowlisted only for local DEV HRMS on DESKTOP-PSCJ6AP\SQLEXPRESS.', 1;

IF OBJECT_ID(N'dbo.DuLieuChamCongGoc', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhanVien', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhanVienCongViec', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NgayLe', N'U') IS NULL
   OR OBJECT_ID(N'dbo.PhanCongCa', N'U') IS NULL
   OR OBJECT_ID(N'dbo.CaLamViec', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhanVienNghiPhep', N'U') IS NULL
    THROW 52501, N'One or more required attendance reference tables are missing.', 1;

IF
(
    SELECT COUNT(DISTINCT employee.MaNhanVien)
    FROM dbo.NhanVien AS employee
    JOIN dbo.NhanVienCongViec AS job
      ON job.MaNhanVien = employee.MaNhanVien
     AND job.IsActive = 1
    WHERE employee.MaNhanVien IN ('000001','000002','000003','000004','000005','000006','000007')
)
<> 7
    THROW 52502, N'The seven selected employees must have active NhanVienCongViec rows.', 1;

IF NOT EXISTS
(
    SELECT 1
    FROM dbo.NgayLe
    WHERE TrangThai = 1
      AND TuNgay <= '20261124'
      AND DenNgay >= '20261124'
)
    THROW 52503, N'No active holiday covers 2026-11-24.', 1;

IF NOT EXISTS (SELECT 1 FROM dbo.LoaiNghiPhep WHERE MaLoaiNghi = 'AL' AND TrangThai = 1)
    THROW 52504, N'Active annual-leave type AL is required for the leave-with-punch fixture.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    EXEC @LockResult = sys.sp_getapplock
        @Resource = N'HRMS_TESTDATA_ATTENDANCE_NOVEMBER_2026_V1',
        @LockMode = N'Exclusive',
        @LockOwner = N'Transaction',
        @LockTimeout = 30000;

    IF @LockResult < 0
        THROW 52505, N'Could not acquire the attendance dataset application lock.', 1;

    DELETE dbo.DuLieuChamCongGoc
    WHERE CreatedBy = @FixtureActor
      AND ThoiGianQuet >= @FromDate
      AND ThoiGianQuet < @ToDate;

    DELETE dbo.NhanVienNghiPhep
    WHERE CreatedBy = @FixtureActor
      AND TuNgay < @ToDate
      AND DenNgay >= @FromDate;

    INSERT dbo.NhanVienNghiPhep
        (MaNhanVien, MaBoPhan, MaChucVu, NgayDangKyLichNghi, TuNgay, DenNgay,
         LyDoNghi, LoaiNghiPhep, SoNgayNghi, TinhTrang, CreatedBy, CreatedAt)
    SELECT TOP (1)
        employee.MaNhanVien, job.MaBoPhan, job.MaChucVu,
        CONVERT(DATE, '20261101'), CONVERT(DATETIME, '20261109'),
        CONVERT(DATETIME, '20261109 23:59:59'),
        N'Dữ liệu kiểm thử chấm công: nghỉ phép nhưng có quẹt thẻ',
        'AL', 1, 'A', @FixtureActor, GETDATE()
    FROM dbo.NhanVien AS employee
    JOIN dbo.NhanVienCongViec AS job
      ON job.MaNhanVien = employee.MaNhanVien
     AND job.IsActive = 1
    WHERE employee.MaNhanVien = '000007'
    ORDER BY job.Id DESC;

    CREATE TABLE #Punches
    (
        MaNhanVien CHAR(6) NOT NULL,
        ThoiGianQuet DATETIME2(0) NOT NULL,
        LoaiSuKien CHAR(1) NOT NULL,
        PRIMARY KEY (MaNhanVien, ThoiGianQuet, LoaiSuKien)
    );

    ;WITH EligibleAssignments AS
    (
        SELECT DISTINCT
            schedule.MaNhanVien,
            schedule.NgayLamViec,
            CONVERT(DATETIME2(0), schedule.ThoiGianBatDau) AS StartAt,
            CONVERT(DATETIME2(0), schedule.ThoiGianKetThuc) AS EndAt,
            DATEDIFF(MINUTE, schedule.ThoiGianBatDau, schedule.ThoiGianKetThuc) AS DurationMinutes
        FROM dbo.PhanCongCa AS schedule
        JOIN dbo.CaLamViec AS shift
          ON shift.MaCa = schedule.MaCa
         AND shift.IsActive = 1
        WHERE schedule.NgayLamViec >= @FromDate
          AND schedule.NgayLamViec < @ToDate
          AND schedule.TrangThai <> '5'
          AND schedule.ThoiGianBatDau IS NOT NULL
          AND schedule.ThoiGianKetThuc IS NOT NULL
          AND DATEDIFF(MINUTE, schedule.ThoiGianBatDau, schedule.ThoiGianKetThuc) > 0
          AND schedule.ThoiGianKetThuc < @ToDate
          AND EXISTS
          (
              SELECT 1
              FROM dbo.NhanVien AS employee
              JOIN dbo.NhanVienCongViec AS job
                ON job.MaNhanVien = employee.MaNhanVien
               AND job.IsActive = 1
              WHERE employee.MaNhanVien = schedule.MaNhanVien
          )
    )
    INSERT #Punches (MaNhanVien, ThoiGianQuet, LoaiSuKien)
    SELECT assignment.MaNhanVien, punch.ThoiGianQuet, punch.LoaiSuKien
    FROM EligibleAssignments AS assignment
    CROSS APPLY
    (
        VALUES
            (assignment.StartAt, 'I'),
            (DATEADD(MINUTE, assignment.DurationMinutes * 2 / 5, assignment.StartAt), 'O'),
            (DATEADD(MINUTE, assignment.DurationMinutes * 3 / 5, assignment.StartAt), 'I'),
            (assignment.EndAt, 'O')
    ) AS punch(ThoiGianQuet, LoaiSuKien)
    WHERE NOT
    (
        (assignment.MaNhanVien = '000002' AND assignment.NgayLamViec = '20261102')
        OR (assignment.MaNhanVien = '000003' AND assignment.NgayLamViec = '20261103')
        OR (assignment.MaNhanVien = '000004' AND assignment.NgayLamViec = '20261104')
        OR (assignment.MaNhanVien = '000005' AND assignment.NgayLamViec = '20261105')
    )
      AND punch.ThoiGianQuet >= @FromDate
      AND punch.ThoiGianQuet < @ToDate;

    INSERT #Punches (MaNhanVien, ThoiGianQuet, LoaiSuKien)
    SELECT schedule.MaNhanVien, punch.ThoiGianQuet, punch.LoaiSuKien
    FROM dbo.PhanCongCa AS schedule
    JOIN dbo.CaLamViec AS shift
      ON shift.MaCa = schedule.MaCa
     AND shift.IsActive = 1
    CROSS APPLY
    (
        VALUES
            (DATEADD(MINUTE, 15, CONVERT(DATETIME2(0), schedule.ThoiGianBatDau)), 'I'),
            (DATEADD(MINUTE, DATEDIFF(MINUTE, schedule.ThoiGianBatDau, schedule.ThoiGianKetThuc) * 2 / 5,
                CONVERT(DATETIME2(0), schedule.ThoiGianBatDau)), 'O'),
            (DATEADD(MINUTE, DATEDIFF(MINUTE, schedule.ThoiGianBatDau, schedule.ThoiGianKetThuc) * 3 / 5,
                CONVERT(DATETIME2(0), schedule.ThoiGianBatDau)), 'I'),
            (DATEADD(MINUTE, -15, CONVERT(DATETIME2(0), schedule.ThoiGianKetThuc)), 'O')
    ) AS punch(ThoiGianQuet, LoaiSuKien)
    WHERE schedule.MaNhanVien = '000003'
      AND schedule.NgayLamViec = '20261103'
      AND schedule.MaCa = '00DAI'
      AND schedule.TrangThai <> '5';

    INSERT #Punches (MaNhanVien, ThoiGianQuet, LoaiSuKien)
    SELECT '000004', punch.ThoiGianQuet, 'I'
    FROM dbo.PhanCongCa AS schedule
    CROSS APPLY
    (
        VALUES
            (CONVERT(DATETIME2(0), schedule.ThoiGianBatDau)),
            (DATEADD(MINUTE, 240, CONVERT(DATETIME2(0), schedule.ThoiGianBatDau))),
            (DATEADD(MINUTE, 300, CONVERT(DATETIME2(0), schedule.ThoiGianBatDau)))
    ) AS punch(ThoiGianQuet)
    WHERE schedule.MaNhanVien = '000004'
      AND schedule.NgayLamViec = '20261104'
      AND schedule.MaCa = '00DAI'
      AND schedule.TrangThai <> '5';

    INSERT #Punches (MaNhanVien, ThoiGianQuet, LoaiSuKien)
    SELECT '000005', punch.ThoiGianQuet, 'O'
    FROM dbo.PhanCongCa AS schedule
    CROSS APPLY
    (
        VALUES
            (DATEADD(MINUTE, 240, CONVERT(DATETIME2(0), schedule.ThoiGianBatDau))),
            (DATEADD(MINUTE, 300, CONVERT(DATETIME2(0), schedule.ThoiGianBatDau))),
            (CONVERT(DATETIME2(0), schedule.ThoiGianKetThuc))
    ) AS punch(ThoiGianQuet)
    WHERE schedule.MaNhanVien = '000005'
      AND schedule.NgayLamViec = '20261105'
      AND schedule.MaCa = '01DAI'
      AND schedule.TrangThai <> '5';

    IF EXISTS
    (
        SELECT 1
        FROM dbo.PhanCongCa
        WHERE MaNhanVien = '000006'
          AND NgayLamViec = '20261101'
          AND TrangThai <> '5'
    )
        THROW 52506, N'2026-11-01 must have no active shift assignment for employee 000006.', 1;

    INSERT #Punches (MaNhanVien, ThoiGianQuet, LoaiSuKien)
    VALUES
        ('000006', '20261101 08:00:00', 'I'),
        ('000006', '20261101 12:00:00', 'O'),
        ('000006', '20261101 13:00:00', 'I'),
        ('000006', '20261101 17:00:00', 'O');

    INSERT dbo.DuLieuChamCongGoc
        (ThoiGianQuet, MaThietBi, MaNguoiDungMay, MaNhanVien, Nguon, LoaiSuKien,
         MaSuKienNguon, MaYeuCauBoSung, LyDo, CreatedBy, CreatedAt, DotDongBoId)
    SELECT punch.ThoiGianQuet, 1, punch.MaNhanVien, punch.MaNhanVien, 'M', punch.LoaiSuKien,
           'EV001', NULL, NULL, @FixtureActor, GETDATE(), NULL
    FROM #Punches AS punch;

    DECLARE @InsertedCount INT = @@ROWCOUNT;

    IF @InsertedCount < 1000
        THROW 52507, N'The attendance fixture is unexpectedly small; no data was committed.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.PhanCongCa AS schedule
        LEFT JOIN dbo.DuLieuChamCongGoc AS punch
          ON punch.MaNhanVien = schedule.MaNhanVien
         AND punch.ThoiGianQuet >= schedule.ThoiGianBatDau
         AND punch.ThoiGianQuet <= schedule.ThoiGianKetThuc
         AND punch.CreatedBy = @FixtureActor
        WHERE schedule.NgayLamViec >= @FromDate
          AND schedule.NgayLamViec < @ToDate
          AND schedule.TrangThai <> '5'
          AND schedule.ThoiGianBatDau IS NOT NULL
          AND schedule.ThoiGianKetThuc IS NOT NULL
          AND schedule.ThoiGianKetThuc > schedule.ThoiGianBatDau
          AND schedule.ThoiGianKetThuc < @ToDate
        GROUP BY schedule.MaNhanVien, schedule.NgayLamViec, schedule.Id
        HAVING COUNT(punch.Id) > 0
           AND COUNT(punch.Id) NOT BETWEEN 3 AND 5
    )
        THROW 52517, N'Each assigned employee-shift with punches must contain 3 to 5 records.', 1;

    IF NOT EXISTS
    (
        SELECT 1
        FROM dbo.PhanCongCa AS schedule
        JOIN dbo.CaLamViec AS shift ON shift.MaCa = schedule.MaCa AND shift.IsActive = 1
        JOIN dbo.NhanVien AS employee ON employee.MaNhanVien = schedule.MaNhanVien
        JOIN dbo.NhanVienCongViec AS job ON job.MaNhanVien = employee.MaNhanVien AND job.IsActive = 1
        JOIN dbo.DuLieuChamCongGoc AS punch
          ON punch.MaNhanVien = schedule.MaNhanVien
         AND punch.ThoiGianQuet = schedule.ThoiGianBatDau
         AND punch.LoaiSuKien = 'I'
         AND punch.CreatedBy = @FixtureActor
        WHERE schedule.MaNhanVien = '000001'
          AND schedule.NgayLamViec = '20261102'
          AND schedule.MaCa = '00DAI'
    )
        THROW 52508, N'The normal exact-shift fixture was not created.', 1;

    IF (SELECT COUNT(*) FROM dbo.DuLieuChamCongGoc
        WHERE MaNhanVien = '000002' AND ThoiGianQuet >= '20261102' AND ThoiGianQuet < '20261103'
          AND CreatedBy = @FixtureActor) <> 0
        THROW 52509, N'The assigned-shift/no-punch fixture is invalid.', 1;

    IF (SELECT COUNT(*) FROM dbo.DuLieuChamCongGoc
        WHERE MaNhanVien = '000003' AND ThoiGianQuet >= '20261103' AND ThoiGianQuet < '20261104'
          AND CreatedBy = @FixtureActor) <> 4
       OR (SELECT MIN(ThoiGianQuet) FROM dbo.DuLieuChamCongGoc
           WHERE MaNhanVien = '000003' AND ThoiGianQuet >= '20261103' AND ThoiGianQuet < '20261104'
             AND LoaiSuKien = 'I' AND CreatedBy = @FixtureActor) <> '20261103 08:15:00'
       OR (SELECT MAX(ThoiGianQuet) FROM dbo.DuLieuChamCongGoc
           WHERE MaNhanVien = '000003' AND ThoiGianQuet >= '20261103' AND ThoiGianQuet < '20261104'
             AND LoaiSuKien = 'O' AND CreatedBy = @FixtureActor) <> '20261103 16:45:00'
        THROW 52510, N'The late/early 15-minute fixture is invalid.', 1;

    IF (SELECT COUNT(*) FROM dbo.DuLieuChamCongGoc
        WHERE MaNhanVien = '000004' AND ThoiGianQuet >= '20261104' AND ThoiGianQuet < '20261105'
          AND CreatedBy = @FixtureActor AND LoaiSuKien = 'O') <> 0
       OR (SELECT COUNT(*) FROM dbo.DuLieuChamCongGoc
           WHERE MaNhanVien = '000004' AND ThoiGianQuet >= '20261104' AND ThoiGianQuet < '20261105'
             AND CreatedBy = @FixtureActor) <> 3
        THROW 52511, N'The missing-OUT fixture is invalid.', 1;

    IF (SELECT COUNT(*) FROM dbo.DuLieuChamCongGoc
        WHERE MaNhanVien = '000005' AND ThoiGianQuet >= '20261105' AND ThoiGianQuet < '20261106'
          AND CreatedBy = @FixtureActor AND LoaiSuKien = 'I') <> 0
       OR (SELECT COUNT(*) FROM dbo.DuLieuChamCongGoc
           WHERE MaNhanVien = '000005' AND ThoiGianQuet >= '20261105' AND ThoiGianQuet < '20261106'
             AND CreatedBy = @FixtureActor) <> 3
        THROW 52512, N'The missing-IN fixture is invalid.', 1;

    IF NOT EXISTS
    (
        SELECT 1
        FROM dbo.DuLieuChamCongGoc AS punch
        WHERE punch.MaNhanVien = '000006'
          AND punch.ThoiGianQuet >= '20261101'
          AND punch.ThoiGianQuet < '20261102'
          AND punch.CreatedBy = @FixtureActor
          AND NOT EXISTS
          (
              SELECT 1
              FROM dbo.PhanCongCa AS schedule
              WHERE schedule.MaNhanVien = punch.MaNhanVien
                AND schedule.NgayLamViec = '20261101'
                AND schedule.TrangThai <> '5'
          )
    )
        THROW 52513, N'The unassigned-shift/with-punch fixture is invalid.', 1;

    IF NOT EXISTS
    (
        SELECT 1
        FROM dbo.NgayLe AS holiday
        JOIN dbo.DuLieuChamCongGoc AS punch
          ON punch.MaNhanVien = '000001'
         AND CONVERT(DATE, punch.ThoiGianQuet) = '20261124'
         AND punch.CreatedBy = @FixtureActor
        WHERE holiday.TrangThai = 1
          AND holiday.TuNgay <= CONVERT(DATE, punch.ThoiGianQuet)
          AND holiday.DenNgay >= CONVERT(DATE, punch.ThoiGianQuet)
    )
        THROW 52514, N'The holiday-with-punch fixture is invalid.', 1;

    IF NOT EXISTS
    (
        SELECT 1
        FROM dbo.NhanVienNghiPhep AS leaveRequest
        JOIN dbo.DuLieuChamCongGoc AS punch
          ON punch.MaNhanVien = leaveRequest.MaNhanVien
         AND punch.ThoiGianQuet >= leaveRequest.TuNgay
         AND punch.ThoiGianQuet <= leaveRequest.DenNgay
         AND punch.CreatedBy = @FixtureActor
        WHERE leaveRequest.MaNhanVien = '000007'
          AND leaveRequest.TinhTrang = 'A'
          AND leaveRequest.CreatedBy = @FixtureActor
          AND EXISTS
          (
              SELECT 1
              FROM dbo.PhanCongCa AS schedule
              WHERE schedule.MaNhanVien = leaveRequest.MaNhanVien
                AND schedule.NgayLamViec = CONVERT(DATE, leaveRequest.TuNgay)
                AND schedule.TrangThai <> '5'
          )
    )
        THROW 52515, N'The approved-leave/with-punch fixture is invalid.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.DuLieuChamCongGoc
        WHERE CreatedBy = @FixtureActor
          AND (ThoiGianQuet < @FromDate OR ThoiGianQuet >= @ToDate)
    )
        THROW 52516, N'Attendance fixture timestamps must remain within November 2026.', 1;

    SELECT
        @InsertedCount AS InsertedPunches,
        (SELECT COUNT(*) FROM dbo.NhanVienNghiPhep WHERE CreatedBy = @FixtureActor) AS FixtureLeaveRows,
        (SELECT CONVERT(DECIMAL(5,2), AVG(CONVERT(DECIMAL(5,2), PunchCount)))
         FROM
         (
             SELECT schedule.MaNhanVien, schedule.NgayLamViec, COUNT(punch.Id) AS PunchCount
             FROM dbo.PhanCongCa AS schedule
             JOIN dbo.DuLieuChamCongGoc AS punch
               ON punch.MaNhanVien = schedule.MaNhanVien
              AND punch.ThoiGianQuet >= schedule.ThoiGianBatDau
              AND punch.ThoiGianQuet <= schedule.ThoiGianKetThuc
              AND punch.CreatedBy = @FixtureActor
             WHERE schedule.NgayLamViec >= @FromDate
               AND schedule.NgayLamViec < @ToDate
               AND schedule.TrangThai <> '5'
               AND schedule.ThoiGianKetThuc < @ToDate
             GROUP BY schedule.MaNhanVien, schedule.NgayLamViec, schedule.Id
         ) AS daily) AS AveragePunchesPerAssignedShift;

    IF @Execute = 1
        COMMIT TRANSACTION;
    ELSE
    BEGIN
        ROLLBACK TRANSACTION;
        PRINT N'Dry run: validations passed; transaction rolled back. Run with -v Execute=1 to persist.';
    END;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;
