USE [HRMS];
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @Execute BIT = $(Execute);
DECLARE @DatasetId NVARCHAR(40) = N'HRMS-PHASE1-100-V1';
DECLARE @ExpectedEmployees INT = 100;
DECLARE @Seed INT = 20261103;
DECLARE @LockResult INT;
DECLARE @StartNumber INT;
DECLARE @ExistingEmployees INT;
DECLARE @ExistingJobs INT;
DECLARE @IsExistingDataset BIT = 0;
DECLARE @ExpectedServer SYSNAME = N'DESKTOP-PSCJ6AP\SQLEXPRESS';

IF DB_NAME() <> N'HRMS' OR CONVERT(NVARCHAR(128), SERVERPROPERTY('ServerName')) <> @ExpectedServer
    THROW 52200, N'Target mismatch: this script is allowlisted only for local DEV HRMS on DESKTOP-PSCJ6AP\SQLEXPRESS.', 1;

IF OBJECT_ID(N'dbo.NhanVien', N'U') IS NULL
   OR OBJECT_ID(N'dbo.NhanVienCongViec', N'U') IS NULL
   OR OBJECT_ID(N'dbo.ChucVu', N'U') IS NULL
   OR OBJECT_ID(N'dbo.BoPhan', N'U') IS NULL
   OR OBJECT_ID(N'dbo.MasterCode', N'U') IS NULL
   OR OBJECT_ID(N'dbo.TiepNhanNhanSu', N'U') IS NULL
   OR OBJECT_ID(N'dbo.HopDongLaoDong', N'U') IS NULL
   OR OBJECT_ID(N'dbo.HopDongLaoDongPhuCap', N'U') IS NULL
    THROW 52201, N'One or more verified HR master-data tables are missing.', 1;

IF COL_LENGTH(N'dbo.NhanVien', N'CreatedBy') IS NULL
   OR COL_LENGTH(N'dbo.NhanVienCongViec', N'CreatedBy') IS NULL
   OR COL_LENGTH(N'dbo.NhanVienCongViec', N'MaNhanVienQuanLy') IS NULL
    THROW 52202, N'Required audit or manager columns are missing; seed generation is blocked.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    EXEC @LockResult = sys.sp_getapplock
        @Resource = N'HRMS_TESTDATA_PHASE1_HRMS-PHASE1-100-V1',
        @LockMode = N'Exclusive',
        @LockOwner = N'Transaction',
        @LockTimeout = 30000;

    IF @LockResult < 0
        THROW 52203, N'Could not acquire the dataset application lock.', 1;

    SELECT @ExistingEmployees = COUNT(*)
    FROM dbo.NhanVien WITH (UPDLOCK, HOLDLOCK)
    WHERE CreatedBy = @DatasetId;

    SELECT @ExistingJobs = COUNT(*)
    FROM dbo.NhanVienCongViec WITH (UPDLOCK, HOLDLOCK)
    WHERE CreatedBy = @DatasetId;

    IF @ExistingEmployees > 0 OR @ExistingJobs > 0
    BEGIN
        IF @ExistingEmployees <> @ExpectedEmployees OR @ExistingJobs <> @ExpectedEmployees
            THROW 52204, N'DATASET_CONFLICT: existing dataset is partial or has unexpected row counts.', 1;

        SET @IsExistingDataset = 1;
        SELECT @StartNumber = MIN(TRY_CONVERT(INT, RTRIM(MaNhanVien)))
        FROM dbo.NhanVien
        WHERE CreatedBy = @DatasetId;

        IF @StartNumber IS NULL
            THROW 52205, N'DATASET_CONFLICT: existing employee codes are not numeric.', 1;
    END
    ELSE
    BEGIN
        DECLARE @EmployeeMax INT;
        DECLARE @ReceptionMax INT;

        SELECT @EmployeeMax = ISNULL(MAX(TRY_CONVERT(INT, RTRIM(MaNhanVien))), 0)
        FROM dbo.NhanVien WITH (UPDLOCK, HOLDLOCK);

        SELECT @ReceptionMax = ISNULL(MAX(TRY_CONVERT(INT, RTRIM(MaNhanVien))), 0)
        FROM dbo.TiepNhanNhanSu WITH (UPDLOCK, HOLDLOCK);

        SET @StartNumber = CASE WHEN @EmployeeMax > @ReceptionMax THEN @EmployeeMax ELSE @ReceptionMax END + 1;
    END;

    IF @StartNumber < 0 OR @StartNumber + @ExpectedEmployees - 1 > 999999
        THROW 52206, N'Employee-code range exceeds the six-digit application format.', 1;

    IF @IsExistingDataset = 0 AND EXISTS
    (
        SELECT 1
        FROM dbo.NhanVien AS nv
        WHERE TRY_CONVERT(INT, RTRIM(nv.MaNhanVien)) BETWEEN @StartNumber AND @StartNumber + @ExpectedEmployees - 1
        UNION ALL
        SELECT 1
        FROM dbo.TiepNhanNhanSu AS tn
        WHERE TRY_CONVERT(INT, RTRIM(tn.MaNhanVien)) BETWEEN @StartNumber AND @StartNumber + @ExpectedEmployees - 1
    )
        THROW 52207, N'BUSINESS_KEY_CONFLICT: proposed employee-code range is already reserved.', 1;

    IF NOT EXISTS (SELECT 1 FROM dbo.MasterCode WHERE MaKey = '01001' AND MaLoai = '01')
       OR NOT EXISTS (SELECT 1 FROM dbo.MasterCode WHERE MaKey = '02000' AND MaLoai = '02')
       OR NOT EXISTS (SELECT 1 FROM dbo.MasterCode WHERE MaKey = '03079' AND MaLoai = '03')
       OR NOT EXISTS (SELECT 1 FROM dbo.MasterCode WHERE MaKey = '04004' AND MaLoai = '04')
       OR NOT EXISTS (SELECT 1 FROM dbo.MasterCode WHERE MaKey = '05005' AND MaLoai = '05')
        THROW 52208, N'BLOCKED_REFERENCE_DATA: one or more employee master codes are unavailable.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM dbo.ChucVu AS cv
        LEFT JOIN dbo.BoPhan AS bp ON bp.MaBoPhan = cv.MaBoPhan
        WHERE bp.MaBoPhan IS NULL
    )
        THROW 52209, N'BLOCKED_REFERENCE_DATA: a position references a missing department.', 1;

    DECLARE @Position01Count INT =
        (SELECT COUNT(*) FROM dbo.ChucVu WHERE RIGHT(RTRIM(MaChucVu), 2) = '01');
    DECLARE @Position02Count INT =
        (SELECT COUNT(*) FROM dbo.ChucVu WHERE RIGHT(RTRIM(MaChucVu), 2) = '02');
    DECLARE @OtherPositionCount INT =
        (SELECT COUNT(*) FROM dbo.ChucVu
         WHERE RIGHT(RTRIM(MaChucVu), 2) NOT IN ('01', '02')
           AND RTRIM(MaChucVu) <> '0000');

    IF @Position01Count <> 9 OR @Position02Count <> 8 OR @OtherPositionCount <> 14
        THROW 52210, N'SCHEMA_OR_REFERENCE_DRIFT: expected 9 *01, 8 *02, 14 other positions, and 0000.', 1;

    DECLARE @LastNames TABLE (Slot INT PRIMARY KEY, Value NVARCHAR(20) NOT NULL);
    DECLARE @MiddleFemale TABLE (Slot INT PRIMARY KEY, Value NVARCHAR(30) NOT NULL);
    DECLARE @MiddleMale TABLE (Slot INT PRIMARY KEY, Value NVARCHAR(30) NOT NULL);
    DECLARE @FirstFemale TABLE (Slot INT PRIMARY KEY, Value NVARCHAR(20) NOT NULL);
    DECLARE @FirstMale TABLE (Slot INT PRIMARY KEY, Value NVARCHAR(20) NOT NULL);

    INSERT @LastNames VALUES
        (1,N'Nguyễn'),(2,N'Trần'),(3,N'Lê'),(4,N'Phạm'),(5,N'Hoàng'),
        (6,N'Huỳnh'),(7,N'Phan'),(8,N'Vũ'),(9,N'Võ'),(10,N'Đặng');
    INSERT @MiddleFemale VALUES
        (1,N'Thị'),(2,N'Ngọc'),(3,N'Thuỳ'),(4,N'Bảo'),(5,N'Khánh');
    INSERT @MiddleMale VALUES
        (1,N'Văn'),(2,N'Minh'),(3,N'Đức'),(4,N'Quốc'),(5,N'Hữu');
    INSERT @FirstFemale VALUES
        (1,N'An'),(2,N'Bình'),(3,N'Chi'),(4,N'Dung'),(5,N'Giang'),
        (6,N'Hương'),(7,N'Lan'),(8,N'Mai'),(9,N'Ngọc'),(10,N'Thảo');
    INSERT @FirstMale VALUES
        (1,N'An'),(2,N'Bình'),(3,N'Cường'),(4,N'Dũng'),(5,N'Hải'),
        (6,N'Hùng'),(7,N'Long'),(8,N'Minh'),(9,N'Nam'),(10,N'Phúc');

    CREATE TABLE #RoleSlots
    (
        SlotOrdinal INT NOT NULL PRIMARY KEY,
        MaBoPhan CHAR(2) NOT NULL,
        MaChucVu CHAR(4) NOT NULL,
        RoleClass TINYINT NOT NULL,
        SlotInRole INT NOT NULL
    );

    ;WITH RankedPositions AS
    (
        SELECT
            cv.MaBoPhan,
            cv.MaChucVu,
            ROW_NUMBER() OVER
            (
                PARTITION BY CASE
                    WHEN RIGHT(RTRIM(cv.MaChucVu), 2) NOT IN ('01', '02')
                     AND RTRIM(cv.MaChucVu) <> '0000' THEN 1 ELSE 0 END
                ORDER BY cv.MaBoPhan, cv.MaChucVu
            ) AS PositionRank
        FROM dbo.ChucVu AS cv
    ),
    RoleCapacity AS
    (
        SELECT
            rp.MaBoPhan,
            rp.MaChucVu,
            CONVERT(TINYINT, CASE
                WHEN RIGHT(RTRIM(rp.MaChucVu), 2) = '01' THEN 1
                WHEN RIGHT(RTRIM(rp.MaChucVu), 2) = '02' THEN 2
                WHEN RTRIM(rp.MaChucVu) = '0000' THEN 3
                ELSE 4 END) AS RoleClass,
            CASE
                WHEN RIGHT(RTRIM(rp.MaChucVu), 2) = '01' THEN 1
                WHEN RIGHT(RTRIM(rp.MaChucVu), 2) = '02' THEN 2
                WHEN RTRIM(rp.MaChucVu) = '0000' THEN 1
                ELSE 5 + CASE WHEN rp.PositionRank <= 4 THEN 1 ELSE 0 END
            END AS Capacity
        FROM RankedPositions AS rp
    ),
    ExpandedSlots AS
    (
        SELECT
            rc.MaBoPhan,
            rc.MaChucVu,
            rc.RoleClass,
            slot.SlotInRole
        FROM RoleCapacity AS rc
        CROSS APPLY
        (
            VALUES (1),(2),(3),(4),(5),(6)
        ) AS slot(SlotInRole)
        WHERE slot.SlotInRole <= rc.Capacity
    ),
    OrderedSlots AS
    (
        SELECT
            CONVERT(INT, ROW_NUMBER() OVER
            (
                ORDER BY MaBoPhan, RoleClass, MaChucVu, SlotInRole
            )) AS SlotOrdinal,
            MaBoPhan,
            MaChucVu,
            RoleClass,
            SlotInRole
        FROM ExpandedSlots
    )
    INSERT #RoleSlots(SlotOrdinal, MaBoPhan, MaChucVu, RoleClass, SlotInRole)
    SELECT SlotOrdinal, MaBoPhan, MaChucVu, RoleClass, SlotInRole
    FROM OrderedSlots;

    IF (SELECT COUNT(*) FROM #RoleSlots) <> @ExpectedEmployees
        THROW 52211, N'Position quotas do not produce exactly 100 employee-job rows.', 1;

    CREATE TABLE #EmployeeSeed
    (
        Ordinal INT NOT NULL PRIMARY KEY,
        MaNhanVien CHAR(6) NOT NULL UNIQUE,
        Ho NVARCHAR(20) NOT NULL,
        TenDem NVARCHAR(60) NOT NULL,
        Ten NVARCHAR(40) NOT NULL,
        GioiTinh CHAR(1) NOT NULL,
        NgaySinh DATE NOT NULL,
        NgayCap DATE NOT NULL,
        NgayTuyenDung DATE NOT NULL,
        DiaChi NVARCHAR(200) NOT NULL,
        Email NVARCHAR(100) NOT NULL,
        SoDienThoai NVARCHAR(26) NOT NULL
    );

    ;WITH Numbers AS
    (
        SELECT TOP (@ExpectedEmployees)
            CONVERT(INT, ROW_NUMBER() OVER (ORDER BY (SELECT NULL))) AS N
        FROM sys.all_objects AS a
        CROSS JOIN sys.all_objects AS b
    ),
    PersonBase AS
    (
        SELECT
            n.N,
            CONVERT(CHAR(6), RIGHT('000000' + CONVERT(VARCHAR(6), @StartNumber + n.N - 1), 6)) AS MaNhanVien,
            CONVERT(CHAR(1), CASE WHEN (n.N + @Seed) % 2 = 0 THEN 'F' ELSE 'M' END) AS GioiTinh,
            DATEADD(DAY, -((22 * 365) + ((n.N * 137 + @Seed) % (20 * 365))), CONVERT(DATE, GETDATE())) AS NgaySinh,
            DATEADD(DAY, ((n.N * 37 + @Seed) % (DATEDIFF(DAY, CONVERT(DATE,'20210101'), CONVERT(DATE,GETDATE())) + 1)),
                    CONVERT(DATE,'20210101')) AS NgayTuyenDung,
            ((n.N - 1) / 50) + 1 AS LastNameSlot,
            ((n.N - 1) / 10) % 5 + 1 AS MiddleNameSlot,
            (n.N - 1) % 10 + 1 AS FirstNameSlot
        FROM Numbers AS n
    )
    INSERT #EmployeeSeed
        (Ordinal, MaNhanVien, Ho, TenDem, Ten, GioiTinh, NgaySinh, NgayCap, NgayTuyenDung, DiaChi, Email, SoDienThoai)
    SELECT
        p.N,
        p.MaNhanVien,
        ln.Value,
        CASE WHEN p.GioiTinh = 'F' THEN mf.Value ELSE mm.Value END,
        CASE WHEN p.GioiTinh = 'F' THEN ff.Value ELSE fm.Value END,
        p.GioiTinh,
        p.NgaySinh,
        DATEADD(YEAR, 18, p.NgaySinh),
        p.NgayTuyenDung,
        CONCAT(N'Địa chỉ giả lập - hồ sơ kiểm thử ', RTRIM(p.MaNhanVien)),
        CONCAT(N'hrms-test-', RTRIM(p.MaNhanVien), N'@example.test'),
        CONCAT(N'0000', RTRIM(p.MaNhanVien))
    FROM PersonBase AS p
    INNER JOIN @LastNames AS ln ON ln.Slot = p.LastNameSlot
    INNER JOIN @MiddleFemale AS mf ON mf.Slot = p.MiddleNameSlot
    INNER JOIN @MiddleMale AS mm ON mm.Slot = p.MiddleNameSlot
    INNER JOIN @FirstFemale AS ff ON ff.Slot = p.FirstNameSlot
    INNER JOIN @FirstMale AS fm ON fm.Slot = p.FirstNameSlot;

    CREATE TABLE #JobSeed
    (
        Ordinal INT NOT NULL PRIMARY KEY,
        MaNhanVien CHAR(6) NOT NULL UNIQUE,
        MaBoPhan CHAR(2) NOT NULL,
        MaChucVu CHAR(4) NOT NULL,
        MaNhanVienQuanLy CHAR(6) NULL,
        NgayBoNhiem DATE NOT NULL
    );

    INSERT #JobSeed(Ordinal, MaNhanVien, MaBoPhan, MaChucVu, MaNhanVienQuanLy, NgayBoNhiem)
    SELECT
        e.Ordinal,
        e.MaNhanVien,
        r.MaBoPhan,
        r.MaChucVu,
        manager.MaNhanVienQuanLy,
        e.NgayTuyenDung
    FROM #EmployeeSeed AS e
    INNER JOIN #RoleSlots AS r ON r.SlotOrdinal = e.Ordinal
    OUTER APPLY
    (
        SELECT TOP (1) eManager.MaNhanVien AS MaNhanVienQuanLy
        FROM #RoleSlots AS managerRole
        INNER JOIN #EmployeeSeed AS eManager ON eManager.Ordinal = managerRole.SlotOrdinal
        WHERE managerRole.MaBoPhan = r.MaBoPhan
          AND
          (
              (r.RoleClass = 2 AND managerRole.RoleClass = 1)
              OR (r.RoleClass = 1 AND r.MaBoPhan = '00'
                  AND RTRIM(managerRole.MaChucVu) = '0000')
              OR (r.RoleClass = 4 AND managerRole.RoleClass = 2)
              OR (r.RoleClass = 4 AND managerRole.RoleClass = 1
                  AND NOT EXISTS
                  (
                      SELECT 1 FROM #RoleSlots AS deputy
                      WHERE deputy.MaBoPhan = r.MaBoPhan AND deputy.RoleClass = 2
                  ))
          )
        ORDER BY managerRole.RoleClass, managerRole.MaChucVu, managerRole.SlotInRole
    ) AS manager;

    IF EXISTS
    (
        SELECT MaNhanVien FROM #EmployeeSeed GROUP BY MaNhanVien HAVING COUNT(*) <> 1
    )
       OR EXISTS
    (
        SELECT Email FROM #EmployeeSeed GROUP BY Email HAVING COUNT(*) <> 1
    )
       OR EXISTS
    (
        SELECT 1
        FROM #JobSeed AS j
        LEFT JOIN dbo.BoPhan AS bp ON bp.MaBoPhan = j.MaBoPhan
        LEFT JOIN dbo.ChucVu AS cv ON cv.MaChucVu = j.MaChucVu AND cv.MaBoPhan = j.MaBoPhan
        LEFT JOIN #EmployeeSeed AS manager ON manager.MaNhanVien = j.MaNhanVienQuanLy
        WHERE bp.MaBoPhan IS NULL OR cv.MaChucVu IS NULL
           OR (j.MaNhanVienQuanLy IS NOT NULL AND manager.MaNhanVien IS NULL)
           OR j.MaNhanVien = j.MaNhanVienQuanLy
    )
        THROW 52212, N'Generated dataset failed uniqueness or reference validation.', 1;

    IF @IsExistingDataset = 1
    BEGIN
        IF EXISTS
        (
            SELECT 1
            FROM #EmployeeSeed AS e
            LEFT JOIN dbo.NhanVien AS nv ON nv.MaNhanVien = e.MaNhanVien AND nv.CreatedBy = @DatasetId
            WHERE nv.MaNhanVien IS NULL
               OR ISNULL(nv.Email, N'') <> e.Email
               OR ISNULL(nv.CCCD, N'') <> CONCAT(N'TEST-', RTRIM(e.MaNhanVien))
               OR ISNULL(nv.TrangThaiNhanVien, '') <> '1'
        )
           OR EXISTS
        (
            SELECT 1
            FROM #JobSeed AS expected
            LEFT JOIN dbo.NhanVienCongViec AS actual
                ON actual.MaNhanVien = expected.MaNhanVien AND actual.CreatedBy = @DatasetId
            WHERE actual.MaNhanVien IS NULL
               OR actual.MaBoPhan <> expected.MaBoPhan
               OR actual.MaChucVu <> expected.MaChucVu
               OR ISNULL(RTRIM(actual.MaNhanVienQuanLy), '') <> ISNULL(RTRIM(expected.MaNhanVienQuanLy), '')
               OR (SELECT COUNT(*)
                   FROM dbo.NhanVienCongViec AS duplicate
                   WHERE duplicate.MaNhanVien = expected.MaNhanVien AND duplicate.CreatedBy = @DatasetId) <> 1
        )
            THROW 52213, N'DATASET_CONFLICT: existing marked rows do not match the deterministic dataset.', 1;

        SELECT
            N'ALREADY_PRESENT' AS Result,
            @DatasetId AS DatasetId,
            @ExpectedEmployees AS EmployeeCount,
            @ExpectedEmployees AS CurrentJobCount,
            0 AS ContractCount,
            0 AS AllowanceCount,
            @Seed AS Seed,
            @StartNumber AS FirstEmployeeNumber,
            @StartNumber + @ExpectedEmployees - 1 AS LastEmployeeNumber;

        SELECT
            RTRIM(j.MaNhanVien) AS MaNhanVien,
            RTRIM(j.MaBoPhan) AS MaBoPhan,
            RTRIM(j.MaChucVu) AS MaChucVu,
            RTRIM(j.MaNhanVienQuanLy) AS MaNhanVienQuanLy,
            j.Id AS NhanVienCongViecId,
            j.NgayBoNhiem
        FROM dbo.NhanVienCongViec AS j
        WHERE j.CreatedBy = @DatasetId
        ORDER BY j.MaBoPhan, j.MaChucVu, j.MaNhanVien;

        COMMIT TRANSACTION;
        RETURN;
    END;

    IF EXISTS
    (
        SELECT 1 FROM dbo.NhanVien
        WHERE TRY_CONVERT(INT, RTRIM(MaNhanVien)) BETWEEN @StartNumber AND @StartNumber + @ExpectedEmployees - 1
    )
       OR EXISTS
    (
        SELECT 1 FROM dbo.TiepNhanNhanSu
        WHERE TRY_CONVERT(INT, RTRIM(MaNhanVien)) BETWEEN @StartNumber AND @StartNumber + @ExpectedEmployees - 1
    )
        THROW 52214, N'BUSINESS_KEY_CONFLICT: employee codes became reserved during generation.', 1;

    IF @Execute = 0
    BEGIN
        SELECT
            N'DRY_RUN_ONLY_NO_DATABASE_WRITES' AS Result,
            @DatasetId AS DatasetId,
            @ExpectedEmployees AS EmployeeCount,
            (SELECT COUNT(*) FROM #JobSeed) AS CurrentJobCount,
            0 AS ContractCount,
            0 AS AllowanceCount,
            @Seed AS Seed,
            @StartNumber AS FirstEmployeeNumber,
            @StartNumber + @ExpectedEmployees - 1 AS LastEmployeeNumber,
            @Position01Count AS PositionCodesEnding01,
            @Position02Count AS PositionCodesEnding02,
            25 AS LeadershipAssignments,
            75 AS OtherPositionAssignments;

        SELECT
            RTRIM(r.MaBoPhan) AS MaBoPhan,
            RTRIM(r.MaChucVu) AS MaChucVu,
            cv.TenChucVu,
            CASE r.RoleClass WHEN 1 THEN N'*01 / 1 nhân viên'
                             WHEN 2 THEN N'*02 / 2 nhân viên'
                             WHEN 3 THEN N'0000 / 1 nhân viên'
                             ELSE N'Chức danh còn lại' END AS QuyTacGan,
            COUNT(*) AS SoNhanVienDuKien
        FROM #RoleSlots AS r
        INNER JOIN dbo.ChucVu AS cv ON cv.MaChucVu = r.MaChucVu AND cv.MaBoPhan = r.MaBoPhan
        GROUP BY r.MaBoPhan, r.MaChucVu, cv.TenChucVu, r.RoleClass
        ORDER BY r.MaBoPhan, r.MaChucVu;

        SELECT TOP (10)
            RTRIM(e.MaNhanVien) AS MaNhanVien,
            CONCAT(e.Ho, N' ', e.TenDem, N' ', e.Ten) AS HoTenGiaLap,
            RTRIM(j.MaBoPhan) AS MaBoPhan,
            RTRIM(j.MaChucVu) AS MaChucVu,
            RTRIM(j.MaNhanVienQuanLy) AS MaNhanVienQuanLy,
            e.NgayTuyenDung
        FROM #EmployeeSeed AS e
        INNER JOIN #JobSeed AS j ON j.Ordinal = e.Ordinal
        ORDER BY e.Ordinal;

        ROLLBACK TRANSACTION;
        RETURN;
    END;

    INSERT dbo.NhanVien
    (
        MaNhanVien, Ho, TenDem, Ten, GioiTinh, NgaySinh,
        DanToc, TonGiao, NoiSinh, DiaChiThuongTru, DiaChiLienHe,
        Email, SoDienThoai, TrinhDoHocVan, TrinhDoChuyenMon,
        CCCD, NgayCap, NoiCap, NgayTuyenDung, SoNguoiPhuThuoc,
        TrangThaiNhanVien, CreatedAt, CreatedBy
    )
    SELECT
        e.MaNhanVien, e.Ho, e.TenDem, e.Ten, e.GioiTinh, e.NgaySinh,
        '01001', '02000', '03079', e.DiaChi, e.DiaChi,
        e.Email, e.SoDienThoai, '04004', '05005',
        CONCAT(N'TEST-', RTRIM(e.MaNhanVien)), e.NgayCap, '03079',
        e.NgayTuyenDung, e.Ordinal % 4, '1', SYSDATETIME(), @DatasetId
    FROM #EmployeeSeed AS e;

    IF @@ROWCOUNT <> @ExpectedEmployees
        THROW 52215, N'Employee insert count did not match the expected 100 rows.', 1;

    DECLARE @InsertedJobs TABLE
    (
        Id BIGINT NOT NULL,
        MaNhanVien CHAR(6) NOT NULL,
        MaBoPhan CHAR(2) NOT NULL,
        MaChucVu CHAR(4) NOT NULL,
        MaNhanVienQuanLy CHAR(6) NULL,
        NgayBoNhiem DATE NOT NULL
    );

    INSERT dbo.NhanVienCongViec
    (
        MaNhanVien, MaBoPhan, MaChucVu, NgayBoNhiem, NgayKetThuc,
        MaNhanVienQuanLy, IsActive, CreatedAt, CreatedBy
    )
    OUTPUT
        INSERTED.Id, INSERTED.MaNhanVien, INSERTED.MaBoPhan,
        INSERTED.MaChucVu, INSERTED.MaNhanVienQuanLy, INSERTED.NgayBoNhiem
    INTO @InsertedJobs(Id, MaNhanVien, MaBoPhan, MaChucVu, MaNhanVienQuanLy, NgayBoNhiem)
    SELECT
        j.MaNhanVien, j.MaBoPhan, j.MaChucVu, j.NgayBoNhiem, NULL,
        j.MaNhanVienQuanLy, 1, SYSDATETIME(), @DatasetId
    FROM #JobSeed AS j;

    IF (SELECT COUNT(*) FROM @InsertedJobs) <> @ExpectedEmployees
        THROW 52216, N'Current-job insert count did not match the expected 100 rows.', 1;

    IF EXISTS
    (
        SELECT 1
        FROM @InsertedJobs AS j
        LEFT JOIN dbo.NhanVien AS nv ON nv.MaNhanVien = j.MaNhanVien
        LEFT JOIN dbo.BoPhan AS bp ON bp.MaBoPhan = j.MaBoPhan
        LEFT JOIN dbo.ChucVu AS cv ON cv.MaChucVu = j.MaChucVu AND cv.MaBoPhan = j.MaBoPhan
        LEFT JOIN dbo.NhanVien AS manager ON manager.MaNhanVien = j.MaNhanVienQuanLy
        WHERE nv.MaNhanVien IS NULL OR bp.MaBoPhan IS NULL OR cv.MaChucVu IS NULL
           OR (j.MaNhanVienQuanLy IS NOT NULL AND manager.MaNhanVien IS NULL)
    )
        THROW 52217, N'Post-insert reference verification failed.', 1;

    COMMIT TRANSACTION;

    SELECT
        N'CREATED' AS Result,
        @DatasetId AS DatasetId,
        COUNT_BIG(*) AS EmployeeCount,
        (SELECT COUNT_BIG(*) FROM dbo.NhanVienCongViec WHERE CreatedBy = @DatasetId) AS CurrentJobCount,
        CONVERT(INT, 0) AS ContractCount,
        CONVERT(INT, 0) AS AllowanceCount,
        @Seed AS Seed,
        @StartNumber AS FirstEmployeeNumber,
        @StartNumber + @ExpectedEmployees - 1 AS LastEmployeeNumber
    FROM dbo.NhanVien
    WHERE CreatedBy = @DatasetId;

    SELECT
        RTRIM(MaNhanVien) AS MaNhanVien,
        RTRIM(MaBoPhan) AS MaBoPhan,
        RTRIM(MaChucVu) AS MaChucVu,
        RTRIM(MaNhanVienQuanLy) AS MaNhanVienQuanLy,
        Id AS NhanVienCongViecId,
        NgayBoNhiem
    FROM dbo.NhanVienCongViec
    WHERE CreatedBy = @DatasetId
    ORDER BY MaBoPhan, MaChucVu, MaNhanVien;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
