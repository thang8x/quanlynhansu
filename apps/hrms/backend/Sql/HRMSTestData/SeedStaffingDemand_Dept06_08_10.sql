USE [HRMS];
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @Execute BIT = $(Execute);
DECLARE @ExpectedServer SYSNAME = N'DESKTOP-PSCJ6AP\SQLEXPRESS';
DECLARE @Today DATE = CONVERT(DATE, GETDATE());
DECLARE @LockResult INT;
DECLARE @InsertedRows INT = 0;

IF DB_NAME() <> N'HRMS'
   OR CONVERT(NVARCHAR(128), SERVERPROPERTY('ServerName')) <> @ExpectedServer
    THROW 52400, N'Target mismatch: this script is allowlisted only for local DEV HRMS on DESKTOP-PSCJ6AP\SQLEXPRESS.', 1;

IF OBJECT_ID(N'dbo.NhanVien', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhanVienCongViec', N'U') IS NULL
   OR OBJECT_ID(N'dbo.BoPhan', N'U') IS NULL
   OR OBJECT_ID(N'dbo.CaLamViec', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhuCauDinhBien', N'U') IS NULL
    THROW 52401, N'One or more required employee, department, shift, or staffing-demand tables are missing.', 1;

IF COL_LENGTH(N'dbo.NhanVien', N'MaNhanVien') IS NULL
   OR COL_LENGTH(N'dbo.NhanVien', N'TrangThaiNhanVien') IS NULL
   OR COL_LENGTH(N'dbo.NhanVien', N'NgayNghiViec') IS NULL
   OR COL_LENGTH(N'dbo.NhanVienCongViec', N'MaNhanVien') IS NULL
   OR COL_LENGTH(N'dbo.NhanVienCongViec', N'MaBoPhan') IS NULL
   OR COL_LENGTH(N'dbo.NhanVienCongViec', N'IsActive') IS NULL
   OR COL_LENGTH(N'dbo.CaLamViec', N'MaCa') IS NULL
   OR COL_LENGTH(N'dbo.CaLamViec', N'MaBoPhan') IS NULL
   OR COL_LENGTH(N'dbo.CaLamViec', N'LoaiHinhLamViec') IS NULL
   OR COL_LENGTH(N'dbo.CaLamViec', N'IsActive') IS NULL
   OR COL_LENGTH(N'dbo.NhuCauDinhBien', N'MaPhongBan') IS NULL
   OR COL_LENGTH(N'dbo.NhuCauDinhBien', N'MaCa') IS NULL
   OR COL_LENGTH(N'dbo.NhuCauDinhBien', N'NgayApDung') IS NULL
   OR COL_LENGTH(N'dbo.NhuCauDinhBien', N'ThuTrongTuan') IS NULL
   OR COL_LENGTH(N'dbo.NhuCauDinhBien', N'SoLuongToiThieu') IS NULL
   OR COL_LENGTH(N'dbo.NhuCauDinhBien', N'SoLuongToiDa') IS NULL
    THROW 52402, N'Schema drift: one or more required columns are missing.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    IF @Execute = 1
    BEGIN
        EXEC @LockResult = sys.sp_getapplock
            @Resource = N'HRMS_TESTDATA_STAFFING_DEMAND_06_08_10_V1',
            @LockMode = N'Exclusive',
            @LockOwner = N'Transaction',
            @LockTimeout = 30000;

        IF @LockResult < 0
            THROW 52403, N'Could not acquire the staffing-demand dataset application lock.', 1;
    END;

    CREATE TABLE #TargetDepartments
    (
        MaBoPhan CHAR(2) NOT NULL PRIMARY KEY
    );
    INSERT #TargetDepartments (MaBoPhan) VALUES ('06'), ('08'), ('10');

    CREATE TABLE #RequestedShifts
    (
        MaBoPhan CHAR(2) NOT NULL,
        MaCa CHAR(5) NOT NULL PRIMARY KEY
    );
    INSERT #RequestedShifts (MaBoPhan, MaCa)
    SELECT department.MaBoPhan, CONCAT(department.MaBoPhan, suffix.MaCaSuffix)
    FROM #TargetDepartments AS department
    CROSS JOIN (VALUES ('A02'), ('M06'), ('N00')) AS suffix(MaCaSuffix);

    SELECT
        requested.MaBoPhan AS ExpectedMaBoPhan,
        requested.MaCa,
        COUNT(shift.MaCa) AS ShiftRows,
        MAX(RTRIM(shift.MaBoPhan)) AS ActualMaBoPhan,
        MAX(CONVERT(INT, shift.IsActive)) AS IsActive,
        MAX(RTRIM(shift.LoaiHinhLamViec)) AS LoaiHinhLamViec
    INTO #ShiftAudit
    FROM #RequestedShifts AS requested
    LEFT JOIN dbo.CaLamViec AS shift
      ON shift.MaCa = requested.MaCa
    GROUP BY requested.MaBoPhan, requested.MaCa;

    SELECT
        ExpectedMaBoPhan AS MaBoPhan,
        MaCa,
        ActualMaBoPhan,
        CASE
            WHEN ShiftRows = 0 THEN N'MISSING_CA'
            WHEN ShiftRows > 1 THEN N'DUPLICATE_MA_CA'
            WHEN ActualMaBoPhan IS NULL THEN N'CHUA_GAN_BO_PHAN'
            WHEN ActualMaBoPhan <> ExpectedMaBoPhan THEN N'SAI_BO_PHAN'
            WHEN ISNULL(IsActive, 0) <> 1 THEN N'CA_NGUNG_HOAT_DONG'
            WHEN ISNULL(LoaiHinhLamViec, N'') <> N'C' THEN N'KHONG_PHAI_CA_XOAY'
            ELSE N'OK'
        END AS ShiftStatus
    INTO #ShiftStatus
    FROM #ShiftAudit;

    SELECT
        MaBoPhan,
        MaCa,
        ROW_NUMBER() OVER (PARTITION BY MaBoPhan ORDER BY MaCa) AS ShiftOrdinal,
        COUNT(*) OVER (PARTITION BY MaBoPhan) AS ShiftCountInDepartment
    INTO #ShiftCandidates
    FROM #ShiftStatus
    WHERE ShiftStatus = N'OK';

    CREATE TABLE #DepartmentStaff
    (
        MaBoPhan CHAR(2) NOT NULL PRIMARY KEY,
        DepartmentExists BIT NOT NULL,
        ActiveEmployeeCount INT NOT NULL
    );

    ;WITH ActiveJobCounts AS
    (
        SELECT
            job.MaNhanVien,
            COUNT(*) AS ActiveJobCount,
            MAX(job.MaBoPhan) AS MaBoPhan
        FROM dbo.NhanVienCongViec AS job
        INNER JOIN dbo.NhanVien AS employee
          ON employee.MaNhanVien = job.MaNhanVien
        WHERE job.IsActive = 1
          AND employee.TrangThaiNhanVien = '1'
          AND (employee.NgayNghiViec IS NULL OR employee.NgayNghiViec > @Today)
        GROUP BY job.MaNhanVien
    ),
    EmployeesWithOneActiveJob AS
    (
        SELECT MaNhanVien, MaBoPhan
        FROM ActiveJobCounts
        WHERE ActiveJobCount = 1
    )
    INSERT #DepartmentStaff (MaBoPhan, DepartmentExists, ActiveEmployeeCount)
    SELECT
        department.MaBoPhan,
        CONVERT(BIT, CASE WHEN masterDepartment.MaBoPhan IS NULL THEN 0 ELSE 1 END),
        COUNT(DISTINCT employee.MaNhanVien)
    FROM #TargetDepartments AS department
    LEFT JOIN dbo.BoPhan AS masterDepartment
      ON masterDepartment.MaBoPhan = department.MaBoPhan
    LEFT JOIN EmployeesWithOneActiveJob AS employee
      ON employee.MaBoPhan = department.MaBoPhan
    GROUP BY department.MaBoPhan, masterDepartment.MaBoPhan;

    SELECT
        candidate.MaBoPhan,
        candidate.MaCa,
        staff.ActiveEmployeeCount,
        CONVERT(INT,
            ((staff.ActiveEmployeeCount * 6 / 7) / candidate.ShiftCountInDepartment)
            + CASE WHEN candidate.ShiftOrdinal <=
                ((staff.ActiveEmployeeCount * 6 / 7) % candidate.ShiftCountInDepartment)
                THEN 1 ELSE 0 END) AS SoLuongToiThieu,
        CONVERT(INT,
            ((staff.ActiveEmployeeCount * 6 + 6) / 7 / candidate.ShiftCountInDepartment)
            + CASE WHEN candidate.ShiftOrdinal <=
                (((staff.ActiveEmployeeCount * 6 + 6) / 7) % candidate.ShiftCountInDepartment)
                THEN 1 ELSE 0 END) AS SoLuongToiDa
    INTO #ValidMappings
    FROM #ShiftCandidates AS candidate
    INNER JOIN #DepartmentStaff AS staff
      ON staff.MaBoPhan = candidate.MaBoPhan
    WHERE staff.DepartmentExists = 1
      AND staff.ActiveEmployeeCount > 0;

    SELECT
        mapping.MaBoPhan,
        mapping.MaCa,
        weekday.ThuTrongTuan,
        mapping.ActiveEmployeeCount,
        mapping.SoLuongToiThieu,
        mapping.SoLuongToiDa,
        (
            SELECT COUNT(*)
            FROM dbo.NhuCauDinhBien AS demand
            WHERE demand.MaPhongBan = mapping.MaBoPhan
              AND demand.MaCa = mapping.MaCa
              AND demand.NgayApDung IS NULL
              AND demand.ThuTrongTuan = weekday.ThuTrongTuan
        ) AS ExistingRows
    INTO #DemandSeed
    FROM #ValidMappings AS mapping
    CROSS JOIN (VALUES (0), (1), (2), (3), (4), (5), (6)) AS weekday(ThuTrongTuan);

    IF @Execute = 1
    BEGIN
        IF EXISTS
        (
            SELECT 1
            FROM dbo.NhuCauDinhBien AS demand WITH (UPDLOCK, HOLDLOCK)
            INNER JOIN #DemandSeed AS seed
              ON seed.MaBoPhan = demand.MaPhongBan
             AND seed.MaCa = demand.MaCa
             AND seed.ThuTrongTuan = demand.ThuTrongTuan
            WHERE demand.NgayApDung IS NULL
            GROUP BY demand.MaPhongBan, demand.MaCa, demand.ThuTrongTuan
            HAVING COUNT(*) > 1
        )
            THROW 52404, N'DATASET_CONFLICT: duplicate recurring staffing-demand rows already exist for a target key.', 1;

        INSERT dbo.NhuCauDinhBien
            (MaPhongBan, MaCa, NgayApDung, ThuTrongTuan, SoLuongToiThieu, SoLuongToiDa)
        SELECT
            seed.MaBoPhan,
            seed.MaCa,
            NULL,
            seed.ThuTrongTuan,
            seed.SoLuongToiThieu,
            seed.SoLuongToiDa
        FROM #DemandSeed AS seed
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM dbo.NhuCauDinhBien AS demand WITH (UPDLOCK, HOLDLOCK)
            WHERE demand.MaPhongBan = seed.MaBoPhan
              AND demand.MaCa = seed.MaCa
              AND demand.NgayApDung IS NULL
              AND demand.ThuTrongTuan = seed.ThuTrongTuan
        );

        SET @InsertedRows = @@ROWCOUNT;
    END;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;

SELECT
    staff.MaBoPhan,
    staff.DepartmentExists,
    staff.ActiveEmployeeCount AS SoNhanVienTrongBoPhan,
    CONVERT(INT, (staff.ActiveEmployeeCount * 6) / 7) AS SoLuongToiThieuDuKien,
    CONVERT(INT, (staff.ActiveEmployeeCount * 6 + 6) / 7) AS SoLuongToiDaDuKien
FROM #DepartmentStaff AS staff
ORDER BY staff.MaBoPhan;

SELECT
    status.MaCa,
    status.MaBoPhan,
    status.ActualMaBoPhan,
    status.ShiftStatus,
    CASE
        WHEN status.ShiftStatus = N'OK' AND staff.DepartmentExists = 0
            THEN N'BO_PHAN_KHONG_TON_TAI'
        WHEN status.ShiftStatus = N'OK' AND staff.ActiveEmployeeCount = 0
            THEN N'KHONG_CO_NHAN_VIEN_HOP_LE'
        WHEN status.ShiftStatus = N'OK'
            THEN N'READY'
        ELSE status.ShiftStatus
    END AS DemandStatus,
    staff.ActiveEmployeeCount
FROM #ShiftStatus AS status
LEFT JOIN #ShiftCandidates AS candidate
  ON candidate.MaCa = status.MaCa
LEFT JOIN #DepartmentStaff AS staff
  ON staff.MaBoPhan = status.MaBoPhan
ORDER BY status.MaCa;

SELECT
    MaBoPhan,
    MaCa,
    ThuTrongTuan,
    ActiveEmployeeCount AS SoNhanVienTrongBoPhan,
    SoLuongToiThieu,
    SoLuongToiDa,
    ExistingRows,
    CASE
        WHEN ExistingRows = 0 THEN N'INSERT_IF_EXECUTED'
        WHEN ExistingRows = 1 THEN N'KEEP_EXISTING'
        ELSE N'DUPLICATE_EXISTING'
    END AS ActionPreview
FROM #DemandSeed
ORDER BY MaBoPhan, MaCa, ThuTrongTuan;

SELECT
    CASE WHEN @Execute = 1 THEN N'EXECUTED' ELSE N'PREVIEW_ONLY' END AS RunMode,
    @InsertedRows AS InsertedDemandRows,
    N'CaLamViec was not modified; valid existing department-specific shift rows were used.' AS ShiftTableResult;
