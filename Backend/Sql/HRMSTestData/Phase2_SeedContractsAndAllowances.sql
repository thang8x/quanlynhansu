USE [HRMS];
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @Execute BIT = $(Execute);
DECLARE @DatasetId NVARCHAR(40) = N'HRMS-TEST-CONTRACTS1';
DECLARE @EmployeeDatasetId NVARCHAR(40) = N'HRMS-PHASE1-100-V1';
DECLARE @ExpectedServer SYSNAME = N'DESKTOP-PSCJ6AP\SQLEXPRESS';
DECLARE @ExpectedContracts INT = 100;
DECLARE @ExpectedAllowancesPerContract INT = 8;
DECLARE @TotalIncome NUMERIC(18, 2) = 15000000;
DECLARE @BaseSalary NUMERIC(18, 2) = 2250000;
DECLARE @AllowanceTotal NUMERIC(18, 2) = @TotalIncome - @BaseSalary;
DECLARE @AllowanceAmount NUMERIC(18, 2) = @AllowanceTotal / @ExpectedAllowancesPerContract;
DECLARE @Today DATE = CONVERT(DATE, GETDATE());
DECLARE @Year CHAR(4) = CONVERT(CHAR(4), YEAR(GETDATE()));
DECLARE @LockResult INT;
DECLARE @ExistingContracts INT;
DECLARE @ExistingAllowances INT;
DECLARE @MaxIdSequence BIGINT;

IF DB_NAME() <> N'HRMS'
   OR CONVERT(NVARCHAR(128), SERVERPROPERTY('ServerName')) <> @ExpectedServer
    THROW 52300, N'Target mismatch: this script is allowlisted only for local DEV HRMS on DESKTOP-PSCJ6AP\SQLEXPRESS.', 1;

IF OBJECT_ID(N'dbo.NhanVien', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhanVienCongViec', N'U') IS NULL
   OR OBJECT_ID(N'dbo.MasterCode', N'U') IS NULL
   OR OBJECT_ID(N'dbo.DanhMucPhuCap', N'U') IS NULL
   OR OBJECT_ID(N'dbo.HopDongLaoDong', N'U') IS NULL
   OR OBJECT_ID(N'dbo.HopDongLaoDongPhuCap', N'U') IS NULL
    THROW 52301, N'One or more required employee, master-code, allowance, or contract tables are missing.', 1;

DECLARE @ContractTypes TABLE (MaLoaiHopDong CHAR(5) NOT NULL PRIMARY KEY);
INSERT @ContractTypes (MaLoaiHopDong) VALUES ('07001'), ('07002');

DECLARE @AllowanceCodes TABLE (MaPhuCap CHAR(5) NOT NULL PRIMARY KEY);
INSERT @AllowanceCodes (MaPhuCap)
VALUES ('PC000'), ('PC001'), ('PC002'), ('PC003'),
       ('PC004'), ('PC005'), ('PC006'), ('PC007');

BEGIN TRY
    BEGIN TRANSACTION;

    EXEC @LockResult = sys.sp_getapplock
        @Resource = N'HRMS_TESTDATA_HRMS-TEST-CONTRACTS1',
        @LockMode = N'Exclusive',
        @LockOwner = N'Transaction',
        @LockTimeout = 30000;

    IF @LockResult < 0
        THROW 52302, N'Could not acquire the test-contract dataset application lock.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM @ContractTypes AS requiredType
        WHERE NOT EXISTS
        (
            SELECT 1 FROM dbo.MasterCode AS masterCode
            WHERE masterCode.MaKey = requiredType.MaLoaiHopDong
              AND masterCode.MaLoai = '07'
        )
    )
        THROW 52303, N'BLOCKED_REFERENCE_DATA: MasterCode 07001 and 07002 of type 07 are required.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM @AllowanceCodes AS requiredAllowance
        WHERE NOT EXISTS
        (
            SELECT 1 FROM dbo.DanhMucPhuCap AS allowance
            WHERE allowance.MaPhuCap = requiredAllowance.MaPhuCap
        )
    )
        THROW 52304, N'BLOCKED_REFERENCE_DATA: all allowance codes PC000 through PC007 are required.', 1;

    SELECT @ExistingContracts = COUNT(*)
    FROM dbo.HopDongLaoDong WITH (UPDLOCK, HOLDLOCK)
    WHERE CreatedBy = @DatasetId;

    SELECT @ExistingAllowances = COUNT(*)
    FROM dbo.HopDongLaoDongPhuCap WITH (UPDLOCK, HOLDLOCK)
    WHERE CreatedBy = @DatasetId;

    IF @ExistingContracts > 0 OR @ExistingAllowances > 0
    BEGIN
        IF @ExistingContracts <> @ExpectedContracts
           OR @ExistingAllowances <> @ExpectedContracts * @ExpectedAllowancesPerContract
            THROW 52305, N'DATASET_CONFLICT: existing contract dataset is partial or has unexpected row counts.', 1;

        IF EXISTS
        (
            SELECT 1
            FROM dbo.HopDongLaoDong AS contract
            OUTER APPLY
            (
                SELECT COUNT(*) AS AllowanceCount, SUM(allowance.SoTien) AS AllowanceTotal
                FROM dbo.HopDongLaoDongPhuCap AS allowance
                WHERE allowance.MaHopDong = contract.Id
                  AND allowance.CreatedBy = @DatasetId
            ) AS totals
            WHERE contract.CreatedBy = @DatasetId
              AND
              (
                  totals.AllowanceCount <> @ExpectedAllowancesPerContract
                  OR totals.AllowanceTotal <> contract.LuongPhuCap
                  OR contract.LuongCoBan + contract.LuongPhuCap <> contract.TongThuNhap
                  OR contract.MucDongBHXH * 100 >= contract.TongThuNhap * 20
              )
        )
            THROW 52306, N'DATASET_CONFLICT: existing contracts do not satisfy the allowance or income totals.', 1;

        COMMIT TRANSACTION;

        SELECT N'ALREADY_PRESENT' AS Result, @DatasetId AS DatasetId,
               @ExistingContracts AS ContractCount, @ExistingAllowances AS AllowanceCount,
               @TotalIncome AS TotalIncome, @BaseSalary AS BaseSalary,
               @AllowanceTotal AS AllowanceTotal, @AllowanceAmount AS AmountPerAllowance;
        RETURN;
    END;

    IF (SELECT COUNT(*) FROM dbo.NhanVien WHERE CreatedBy = @EmployeeDatasetId) <> @ExpectedContracts
        THROW 52307, N'BLOCKED_EMPLOYEE_DATA: the expected 100-employee Phase 1 dataset is unavailable.', 1;

    IF EXISTS
    (
        SELECT employee.MaNhanVien
        FROM dbo.NhanVien AS employee
        LEFT JOIN dbo.NhanVienCongViec AS job
          ON job.MaNhanVien = employee.MaNhanVien
         AND job.IsActive = 1
         AND job.NgayKetThuc IS NULL
        WHERE employee.CreatedBy = @EmployeeDatasetId
          AND employee.TrangThaiNhanVien = '1'
        GROUP BY employee.MaNhanVien
        HAVING COUNT(job.Id) <> 1
    )
        THROW 52308, N'BLOCKED_EMPLOYEE_DATA: each seed employee must have exactly one active current job.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.NhanVien AS employee
        WHERE employee.CreatedBy = @EmployeeDatasetId
          AND employee.TrangThaiNhanVien <> '1'
    )
        THROW 52309, N'BLOCKED_EMPLOYEE_DATA: all seed employees must be active.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.NhanVien AS employee
        JOIN dbo.HopDongLaoDong AS contract WITH (UPDLOCK, HOLDLOCK)
          ON contract.MaNhanVien = employee.MaNhanVien
        WHERE employee.CreatedBy = @EmployeeDatasetId
    )
        THROW 52310, N'EMPLOYEE_CONTRACT_CONFLICT: a Phase 1 seed employee already has a contract.', 1;

    SELECT @MaxIdSequence = ISNULL(MAX(TRY_CONVERT(BIGINT, SUBSTRING(Id, 5, 11))), 0)
    FROM dbo.HopDongLaoDong WITH (UPDLOCK, HOLDLOCK)
    WHERE LEFT(Id, 4) = @Year
      AND LEN(RTRIM(Id)) = 15
      AND RTRIM(Id) COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^0-9]%';

    IF @MaxIdSequence + @ExpectedContracts > 99999999999
        THROW 52311, N'Contract ID sequence exceeds the 11-digit yearly range.', 1;

    ;WITH EmployeeRows AS
    (
        SELECT
            employee.MaNhanVien,
            job.MaBoPhan,
            job.MaChucVu,
            ROW_NUMBER() OVER (ORDER BY employee.MaNhanVien) AS EmployeeOrdinal
        FROM dbo.NhanVien AS employee
        JOIN dbo.NhanVienCongViec AS job
          ON job.MaNhanVien = employee.MaNhanVien
         AND job.IsActive = 1
         AND job.NgayKetThuc IS NULL
        WHERE employee.CreatedBy = @EmployeeDatasetId
          AND employee.TrangThaiNhanVien = '1'
    ),
    TypedEmployees AS
    (
        SELECT
            MaNhanVien,
            MaBoPhan,
            MaChucVu,
            CASE WHEN EmployeeOrdinal % 2 = 1 THEN CONVERT(CHAR(5), '07001')
                 ELSE CONVERT(CHAR(5), '07002') END AS MaLoaiHopDong
        FROM EmployeeRows
    ),
    NumberedContracts AS
    (
        SELECT
            MaNhanVien,
            MaBoPhan,
            MaChucVu,
            MaLoaiHopDong,
            ROW_NUMBER() OVER (PARTITION BY MaLoaiHopDong ORDER BY MaNhanVien) AS TypeOrdinal,
            ROW_NUMBER() OVER (ORDER BY MaNhanVien) AS IdOrdinal
        FROM TypedEmployees
    )
    SELECT
        CONVERT(CHAR(4), @Year)
            + RIGHT(REPLICATE('0', 11) + CONVERT(VARCHAR(11), @MaxIdSequence + IdOrdinal), 11) AS Id,
        MaNhanVien,
        MaBoPhan,
        MaChucVu,
        MaLoaiHopDong,
        CONCAT(N'TEST-', RTRIM(MaLoaiHopDong), N'-',
               RIGHT('000' + CONVERT(VARCHAR(3), TypeOrdinal), 3), N'/', @Year) AS SoHopDongLaoDong,
        TypeOrdinal
    INTO #Contracts
    FROM NumberedContracts;

    IF (SELECT COUNT(*) FROM #Contracts) <> @ExpectedContracts
       OR (SELECT COUNT(*) FROM #Contracts WHERE MaLoaiHopDong = '07001') <> @ExpectedContracts / 2
       OR (SELECT COUNT(*) FROM #Contracts WHERE MaLoaiHopDong = '07002') <> @ExpectedContracts / 2
        THROW 52312, N'Contract allocation did not produce 50 employees for each contract type.', 1;

    IF EXISTS
    (
        SELECT 1 FROM #Contracts AS contract
        JOIN dbo.HopDongLaoDong AS existing
          ON existing.Id = contract.Id OR existing.SoHopDongLaoDong = contract.SoHopDongLaoDong
    )
        THROW 52313, N'CONTRACT_KEY_CONFLICT: a generated contract ID or number already exists.', 1;

    IF @Execute = 0
    BEGIN
        COMMIT TRANSACTION;

        SELECT N'PREVIEW' AS Result, @DatasetId AS DatasetId,
               COUNT(*) AS ContractCount,
               SUM(CASE WHEN MaLoaiHopDong = '07001' THEN 1 ELSE 0 END) AS Type07001Count,
               SUM(CASE WHEN MaLoaiHopDong = '07002' THEN 1 ELSE 0 END) AS Type07002Count,
               COUNT(*) * @ExpectedAllowancesPerContract AS AllowanceCount,
               @BaseSalary AS BaseSalary, @BaseSalary AS SocialInsuranceSalary,
               @TotalIncome AS TotalIncome, @AllowanceTotal AS AllowanceTotal,
               @AllowanceAmount AS AmountPerAllowance, @Today AS ContractDate
        FROM #Contracts;

        SELECT TOP (4) MaNhanVien, MaLoaiHopDong, Id, SoHopDongLaoDong
        FROM #Contracts
        ORDER BY MaNhanVien;
        RETURN;
    END;

    INSERT dbo.HopDongLaoDong
    (
        Id, MaNhanVien, SoHopDongLaoDong, MaLoaiHopDong, MaBoPhan, MaChucVu,
        NgayKyHopDong, NgayBatDau, NgayKetThuc, LuongCoBan, MucDongBHXH,
        LuongPhuCap, TongThuNhap, LuongThuViec, TrangThaiHopDong, GhiChu,
        CreatedAt, CreatedBy
    )
    SELECT
        contract.Id, contract.MaNhanVien, contract.SoHopDongLaoDong,
        contract.MaLoaiHopDong, contract.MaBoPhan, contract.MaChucVu,
        @Today, @Today,
        CASE WHEN contract.MaLoaiHopDong = '07001' THEN DATEADD(DAY, 60, @Today)
             ELSE DATEADD(YEAR, 1, @Today) END,
        @BaseSalary, @BaseSalary, @AllowanceTotal, @TotalIncome, @BaseSalary,
        'DRAFT', N'Dữ liệu kiểm thử HRMS; hợp đồng bản nháp.',
        SYSDATETIME(), @DatasetId
    FROM #Contracts AS contract;

    IF @@ROWCOUNT <> @ExpectedContracts
        THROW 52314, N'Contract insert count did not match the expected 100 rows.', 1;

    INSERT dbo.HopDongLaoDongPhuCap
    (
        MaHopDong, MaPhuCap, SoTien, TyLe, MucTinh, GhiChu,
        CreatedBy, CreatedDate, IsActive
    )
    SELECT
        contract.Id, allowance.MaPhuCap, @AllowanceAmount, NULL, NULL,
        N'Dữ liệu phụ cấp kiểm thử; mỗi hợp đồng có đủ PC000-PC007.',
        @DatasetId, GETDATE(), 1
    FROM #Contracts AS contract
    CROSS JOIN @AllowanceCodes AS allowance;

    IF @@ROWCOUNT <> @ExpectedContracts * @ExpectedAllowancesPerContract
        THROW 52315, N'Allowance insert count did not match the expected 800 rows.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.HopDongLaoDong AS contract
        OUTER APPLY
        (
            SELECT COUNT(*) AS AllowanceCount, SUM(allowance.SoTien) AS AllowanceTotal
            FROM dbo.HopDongLaoDongPhuCap AS allowance
            WHERE allowance.MaHopDong = contract.Id
              AND allowance.CreatedBy = @DatasetId
        ) AS totals
        WHERE contract.CreatedBy = @DatasetId
          AND
          (
              totals.AllowanceCount <> @ExpectedAllowancesPerContract
              OR totals.AllowanceTotal <> contract.LuongPhuCap
              OR contract.LuongCoBan + contract.LuongPhuCap <> contract.TongThuNhap
              OR contract.MucDongBHXH * 100 >= contract.TongThuNhap * 20
          )
    )
        THROW 52316, N'Post-insert verification failed for contract income or allowance totals.', 1;

    COMMIT TRANSACTION;

    SELECT N'CREATED' AS Result, @DatasetId AS DatasetId,
           COUNT(*) AS ContractCount,
           SUM(CASE WHEN MaLoaiHopDong = '07001' THEN 1 ELSE 0 END) AS Type07001Count,
           SUM(CASE WHEN MaLoaiHopDong = '07002' THEN 1 ELSE 0 END) AS Type07002Count,
           (SELECT COUNT(*) FROM dbo.HopDongLaoDongPhuCap WHERE CreatedBy = @DatasetId) AS AllowanceCount,
           @BaseSalary AS BaseSalary, @BaseSalary AS SocialInsuranceSalary,
           @TotalIncome AS TotalIncome, @AllowanceTotal AS AllowanceTotal,
           @AllowanceAmount AS AmountPerAllowance, @Today AS ContractDate
    FROM dbo.HopDongLaoDong
    WHERE CreatedBy = @DatasetId;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
