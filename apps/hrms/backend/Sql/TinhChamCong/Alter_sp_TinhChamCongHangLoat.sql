USE [HRMS];
GO

ALTER PROCEDURE dbo.sp_TinhChamCongHangLoat
    @KyChamCongId BIGINT,
    @MaBoPhan CHAR(2) = NULL,
    @PreviewOnly BIT = 1,
    @SoPhutChoPhepTruoc INT = 120,
    @SoPhutChoPhepSau INT = 180,
    @Debug BIT = 1
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @StartedAt DATETIME2(3) = SYSDATETIME();
    DECLARE @StepAt DATETIME2(3) = @StartedAt;
    DECLARE @CalculatedAt DATETIME2(3) = @StartedAt;
    DECLARE @LogMessage NVARCHAR(2047);
    DECLARE @StepRows BIGINT;

    CREATE TABLE #DebugLog
    (
        ThuTu INT IDENTITY(1,1) PRIMARY KEY,
        ThoiDiem DATETIME2(3) NOT NULL DEFAULT SYSDATETIME(),
        Buoc NVARCHAR(80) NOT NULL,
        SoDong BIGINT NULL,
        ThoiGianMs BIGINT NULL,
        ChiTiet NVARCHAR(1000) NULL
    );

    IF @Debug = 1
    BEGIN
        SET @LogMessage = CONCAT(N'[BCCN] START Ky=', @KyChamCongId,
            N', BoPhan=', COALESCE(RTRIM(@MaBoPhan), N'ALL'),
            N', Preview=', @PreviewOnly);
        RAISERROR(N'%s', 10, 1, @LogMessage) WITH NOWAIT;
        INSERT #DebugLog(Buoc, ChiTiet) VALUES(N'START', @LogMessage);
    END;

    IF @SoPhutChoPhepTruoc NOT BETWEEN 0 AND 1440
       OR @SoPhutChoPhepSau NOT BETWEEN 0 AND 1440
        THROW 52103, N'Khoảng thời gian ghép log phải nằm trong 0..1440 phút.', 1;

    DECLARE @TuNgay DATE;
    DECLARE @DenNgay DATE;
    DECLARE @TrangThaiKy CHAR(1);

    SELECT
        @TuNgay = ky.TuNgay,
        @DenNgay = ky.DenNgay,
        @TrangThaiKy = ky.TrangThai
    FROM dbo.KyChamCong AS ky
    WHERE ky.Id = @KyChamCongId;

    IF @TuNgay IS NULL OR @DenNgay IS NULL OR @TuNgay > @DenNgay
        THROW 52104, N'Kỳ chấm công không hợp lệ hoặc không tồn tại.', 1;

    IF @PreviewOnly = 0 AND @TrangThaiKy NOT IN ('O', 'R')
        THROW 52105, N'Chỉ được tính chính thức khi kỳ đang mở hoặc đã mở lại.', 1;

    IF NOT EXISTS
    (
        SELECT 1 FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.BangChamCongNgay')
          AND name = N'KiemTraLanThu'
          AND TYPE_NAME(user_type_id) = N'int'
    )
       OR NOT EXISTS
    (
        SELECT 1 FROM sys.columns
        WHERE object_id = OBJECT_ID(N'dbo.BangChamCongNgay')
          AND name = N'NgayKiemTraLanCuoi'
          AND TYPE_NAME(user_type_id) = N'datetime2'
          AND scale = 3
    )
        THROW 52106, N'BangChamCongNgay cần KiemTraLanThu int và NgayKiemTraLanCuoi datetime2(3).', 1;

    DECLARE @SoNgay INT = DATEDIFF(DAY, @TuNgay, @DenNgay) + 1;

    CREATE TABLE #Ngay
    (
        NgayChamCong DATE NOT NULL PRIMARY KEY
    );

    ;WITH Numbers AS
    (
        SELECT TOP (@SoNgay)
            CONVERT(INT, ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) - 1) AS N
        FROM sys.all_objects AS a
        CROSS JOIN sys.all_objects AS b
    )
    INSERT #Ngay(NgayChamCong)
    SELECT DATEADD(DAY, N, @TuNgay)
    FROM Numbers;

    CREATE TABLE #NhanVienNgay
    (
        RowId BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        KyChamCongId BIGINT NOT NULL,
        NgayChamCong DATE NOT NULL,
        MaNhanVien CHAR(6) NOT NULL,
        MaBoPhan CHAR(2) NULL,
        SoLichSuBoPhan BIGINT NOT NULL,
        SoBoPhanHieuLuc INT NOT NULL
    );

    INSERT #NhanVienNgay
        (KyChamCongId, NgayChamCong, MaNhanVien, MaBoPhan, SoLichSuBoPhan, SoBoPhanHieuLuc)
    SELECT
        @KyChamCongId,
        d.NgayChamCong,
        nv.MaNhanVien,
        CASE WHEN COUNT(DISTINCT job.MaBoPhan) = 1 THEN MIN(job.MaBoPhan) END,
        COUNT_BIG(job.Id),
        COUNT(DISTINCT job.MaBoPhan)
    FROM dbo.NhanVien AS nv
    CROSS JOIN #Ngay AS d
    LEFT JOIN dbo.NhanVienCongViec AS job
        ON job.MaNhanVien = nv.MaNhanVien
       -- Effective dates retain historical rows even when IsActive is now false.
       AND job.NgayBoNhiem IS NOT NULL
       AND job.NgayBoNhiem <= d.NgayChamCong
       AND (job.NgayKetThuc IS NULL OR job.NgayKetThuc >= d.NgayChamCong)
    WHERE nv.NgayTuyenDung IS NOT NULL
      AND nv.NgayTuyenDung <= d.NgayChamCong
      AND (nv.NgayNghiViec IS NULL OR nv.NgayNghiViec >= d.NgayChamCong)
    GROUP BY nv.MaNhanVien, d.NgayChamCong
    HAVING @MaBoPhan IS NULL
        OR MAX(CASE WHEN job.MaBoPhan = @MaBoPhan THEN 1 ELSE 0 END) = 1;

    CREATE UNIQUE INDEX UX_NhanVienNgay_NhanVien_Ngay
        ON #NhanVienNgay(MaNhanVien, NgayChamCong);

    IF @Debug = 1
    BEGIN
        SET @StepRows = (SELECT COUNT_BIG(*) FROM #NhanVienNgay);
        INSERT #DebugLog(Buoc, SoDong, ThoiGianMs, ChiTiet)
        VALUES
        (
            N'NHAN_VIEN_NGAY',
            @StepRows,
            DATEDIFF_BIG(MILLISECOND, @StepAt, SYSDATETIME()),
            N'Coverage theo ngày hiệu lực tuyển dụng và lịch sử bộ phận; không đọc dữ liệu cá nhân ra log.'
        );
        SET @StepAt = SYSDATETIME();
    END;

    SELECT
        n.RowId,
        pc.Id AS BangCaId,
        pc.MaNhanVien,
        pc.MaBoPhan,
        pc.MaCa,
        CONVERT(DATETIME2(3), pc.ThoiGianBatDau) AS ThoiGianBatDauCa,
        CONVERT(DATETIME2(3), pc.ThoiGianKetThuc) AS ThoiGianKetThucCa,
        CONVERT(INT, CASE WHEN ca.SoPhutNghi < 0 THEN 0 ELSE ISNULL(ca.SoPhutNghi, 0) END) AS SoPhutNghiGiuaCa,
        DATEADD(MINUTE, -@SoPhutChoPhepTruoc, CONVERT(DATETIME2(3), pc.ThoiGianBatDau)) AS CuaSoTu,
        DATEADD(MINUTE, @SoPhutChoPhepSau, CONVERT(DATETIME2(3), pc.ThoiGianKetThuc)) AS CuaSoDen,
        CONVERT(BIT, CASE
            WHEN pc.ThoiGianBatDau IS NULL
              OR pc.ThoiGianKetThuc IS NULL
              OR pc.ThoiGianKetThuc <= pc.ThoiGianBatDau
            THEN 1 ELSE 0 END) AS CaKhongHopLe,
        CONVERT(BIT, CASE
            WHEN n.MaBoPhan IS NOT NULL
             AND pc.MaBoPhan IS NOT NULL
             AND n.MaBoPhan <> pc.MaBoPhan
            THEN 1 ELSE 0 END) AS LechBoPhan
    INTO #Ca
    FROM #NhanVienNgay AS n
    INNER JOIN dbo.PhanCongCa AS pc
        ON pc.MaNhanVien = n.MaNhanVien
       AND pc.NgayLamViec = n.NgayChamCong
    LEFT JOIN dbo.CaLamViec AS ca
        ON ca.MaCa = pc.MaCa
    WHERE pc.TrangThai <> '5'
      AND pc.MaCa <> 'DO000'
      AND pc.MaLoaiNghiPhep IS NULL;

    CREATE CLUSTERED INDEX CX_Ca_Row_Window
        ON #Ca(RowId, CuaSoTu, CuaSoDen);

    SELECT
        RowId,
        COUNT_BIG(*) AS SoPhanCong,
        CASE WHEN COUNT_BIG(*) = 1 THEN MAX(BangCaId) END AS BangCaId,
        CASE WHEN COUNT_BIG(*) = 1 THEN MAX(MaCa) END AS MaCa,
        CASE WHEN COUNT_BIG(*) = 1 THEN MAX(ThoiGianBatDauCa) END AS ThoiGianBatDauCa,
        CASE WHEN COUNT_BIG(*) = 1 THEN MAX(ThoiGianKetThucCa) END AS ThoiGianKetThucCa,
        CASE WHEN COUNT_BIG(*) = 1 THEN MAX(SoPhutNghiGiuaCa) ELSE 0 END AS SoPhutNghiGiuaCa,
        MAX(CONVERT(INT, CaKhongHopLe)) AS CoCaKhongHopLe,
        MAX(CONVERT(INT, LechBoPhan)) AS CoLechBoPhan
    INTO #ThongKeCa
    FROM #Ca
    GROUP BY RowId;

    CREATE UNIQUE CLUSTERED INDEX CX_ThongKeCa_Row ON #ThongKeCa(RowId);

    DECLARE @MinScan DATETIME2(3) =
        DATEADD(MINUTE, -@SoPhutChoPhepTruoc, CONVERT(DATETIME2(3), @TuNgay));
    DECLARE @MaxScan DATETIME2(3) =
        DATEADD(MINUTE, @SoPhutChoPhepSau, DATEADD(DAY, 1, CONVERT(DATETIME2(3), @DenNgay)));
    DECLARE @MinShiftScan DATETIME2(3);
    DECLARE @MaxShiftScan DATETIME2(3);

    SELECT
        @MinShiftScan = MIN(CuaSoTu),
        @MaxShiftScan = MAX(CuaSoDen)
    FROM #Ca;

    IF @MinShiftScan < @MinScan SET @MinScan = @MinShiftScan;
    IF @MaxShiftScan > @MaxScan SET @MaxScan = @MaxShiftScan;

    CREATE TABLE #GhepLog
    (
        RowId BIGINT NOT NULL,
        LogId BIGINT NOT NULL,
        ThoiGianQuet DATETIME2(3) NOT NULL,
        LoaiSuKien CHAR(1) NOT NULL,
        KhopCuaSoCa BIT NOT NULL
    );

    ;WITH Candidate AS
    (
        SELECT
            n.RowId,
            d.Id AS LogId,
            CONVERT(DATETIME2(3), d.ThoiGianQuet) AS ThoiGianQuet,
            d.LoaiSuKien,
            CONVERT(BIT, CASE WHEN ca.BangCaId IS NULL THEN 0 ELSE 1 END) AS KhopCuaSoCa,
            ROW_NUMBER() OVER
            (
                PARTITION BY d.Id
                ORDER BY
                    CASE WHEN ca.BangCaId IS NULL THEN 1 ELSE 0 END,
                    CASE
                        WHEN ca.BangCaId IS NULL THEN CONVERT(BIGINT, 2147483647)
                        WHEN d.ThoiGianQuet < ca.ThoiGianBatDauCa
                            THEN DATEDIFF_BIG(MILLISECOND, d.ThoiGianQuet, ca.ThoiGianBatDauCa)
                        WHEN d.ThoiGianQuet > ca.ThoiGianKetThucCa
                            THEN DATEDIFF_BIG(MILLISECOND, ca.ThoiGianKetThucCa, d.ThoiGianQuet)
                        ELSE 0
                    END,
                    n.NgayChamCong,
                    ca.BangCaId
            ) AS rn
        FROM dbo.DuLieuChamCongGoc AS d
        INNER JOIN #NhanVienNgay AS n
            ON n.MaNhanVien = d.MaNhanVien
        LEFT JOIN #Ca AS ca
            ON ca.RowId = n.RowId
           AND d.ThoiGianQuet >= ca.CuaSoTu
           AND d.ThoiGianQuet <= ca.CuaSoDen
        WHERE d.ThoiGianQuet >= @MinScan
          AND d.ThoiGianQuet <= @MaxScan
          AND
          (
              ca.BangCaId IS NOT NULL
              OR CONVERT(DATE, d.ThoiGianQuet) = n.NgayChamCong
          )
    )
    INSERT #GhepLog(RowId, LogId, ThoiGianQuet, LoaiSuKien, KhopCuaSoCa)
    SELECT RowId, LogId, ThoiGianQuet, LoaiSuKien, KhopCuaSoCa
    FROM Candidate
    WHERE rn = 1;

    CREATE CLUSTERED INDEX CX_GhepLog_Row_Time
        ON #GhepLog(RowId, ThoiGianQuet);

    SELECT
        RowId,
        COUNT_BIG(*) AS SoLuotQuet,
        SUM(CONVERT(BIGINT, CASE WHEN LoaiSuKien = 'I' THEN 1 ELSE 0 END)) AS SoLogVao,
        SUM(CONVERT(BIGINT, CASE WHEN LoaiSuKien = 'O' THEN 1 ELSE 0 END)) AS SoLogRa,
        SUM(CONVERT(BIGINT, CASE WHEN LoaiSuKien NOT IN ('I', 'O') THEN 1 ELSE 0 END)) AS SoLogKhongPhanLoai,
        SUM(CONVERT(BIGINT, CASE WHEN KhopCuaSoCa = 0 THEN 1 ELSE 0 END)) AS SoLogNgoaiCuaSoCa,
        MIN(ThoiGianQuet) AS LogDau,
        MAX(ThoiGianQuet) AS LogCuoi,
        MIN(CASE WHEN LoaiSuKien = 'I' THEN ThoiGianQuet END) AS GioVaoTheoSuKien,
        MAX(CASE WHEN LoaiSuKien = 'O' THEN ThoiGianQuet END) AS GioRaTheoSuKien
    INTO #TongHopLog
    FROM #GhepLog
    GROUP BY RowId;

    CREATE UNIQUE CLUSTERED INDEX CX_TongHopLog_Row ON #TongHopLog(RowId);

    SELECT n.RowId, COUNT_BIG(*) AS SoDonNghi
    INTO #NghiPhep
    FROM #NhanVienNgay AS n
    INNER JOIN dbo.NhanVienNghiPhep AS np
        ON np.MaNhanVien = n.MaNhanVien
       AND np.TuNgay < DATEADD(DAY, 1, CONVERT(DATETIME2(3), n.NgayChamCong))
       AND np.DenNgay >= CONVERT(DATETIME2(3), n.NgayChamCong)
    GROUP BY n.RowId;

    CREATE UNIQUE CLUSTERED INDEX CX_NghiPhep_Row ON #NghiPhep(RowId);

    SELECT n.RowId, COUNT_BIG(*) AS SoPhanCongNghi
    INTO #PhanCongNghi
    FROM #NhanVienNgay AS n
    INNER JOIN dbo.PhanCongCa AS pc
        ON pc.MaNhanVien = n.MaNhanVien
       AND pc.NgayLamViec = n.NgayChamCong
       AND pc.MaLoaiNghiPhep IS NOT NULL
       AND pc.TrangThai <> '5'
    GROUP BY n.RowId;

    CREATE UNIQUE CLUSTERED INDEX CX_PhanCongNghi_Row ON #PhanCongNghi(RowId);

    SELECT
        n.RowId,
        n.KyChamCongId,
        n.NgayChamCong,
        n.MaNhanVien,
        n.MaBoPhan,
        n.SoLichSuBoPhan,
        n.SoBoPhanHieuLuc,
        ISNULL(c.SoPhanCong, 0) AS SoPhanCong,
        c.BangCaId,
        c.MaCa,
        c.ThoiGianBatDauCa,
        c.ThoiGianKetThucCa,
        ISNULL(c.SoPhutNghiGiuaCa, 0) AS SoPhutNghiGiuaCa,
        ISNULL(c.CoCaKhongHopLe, 0) AS CoCaKhongHopLe,
        ISNULL(c.CoLechBoPhan, 0) AS CoLechBoPhan,
        ISNULL(l.SoLuotQuet, 0) AS SoLuotQuet,
        ISNULL(l.SoLogVao, 0) AS SoLogVao,
        ISNULL(l.SoLogRa, 0) AS SoLogRa,
        ISNULL(l.SoLogKhongPhanLoai, 0) AS SoLogKhongPhanLoai,
        ISNULL(l.SoLogNgoaiCuaSoCa, 0) AS SoLogNgoaiCuaSoCa,
        l.LogDau,
        l.LogCuoi,
        l.GioVaoTheoSuKien,
        l.GioRaTheoSuKien,
        CONVERT(BIT, CASE WHEN EXISTS
        (
            SELECT 1
            FROM dbo.NgayLe AS nl
            WHERE nl.TrangThai = 1
              AND n.NgayChamCong BETWEEN nl.TuNgay AND nl.DenNgay
        ) THEN 1 ELSE 0 END) AS LaNgayLe,
        -- Approval-state codes and partial-day rules are not verified; any overlap requires review.
        CONVERT(BIT, CASE
            WHEN ISNULL(np.SoDonNghi, 0) > 0 OR ISNULL(pcn.SoPhanCongNghi, 0) > 0
            THEN 1 ELSE 0 END) AS CoNghiPhep,
        CASE WHEN ISNULL(pcn.SoPhanCongNghi, 0) = 1
             THEN
             (
                 SELECT MAX(pc.MaLoaiNghiPhep)
                 FROM dbo.PhanCongCa AS pc
                 WHERE pc.MaNhanVien = n.MaNhanVien
                   AND pc.NgayLamViec = n.NgayChamCong
                   AND pc.MaLoaiNghiPhep IS NOT NULL
                   AND pc.TrangThai <> '5'
             )
        END AS MaLoaiNghiPhep
    INTO #NguonNgay
    FROM #NhanVienNgay AS n
    LEFT JOIN #ThongKeCa AS c ON c.RowId = n.RowId
    LEFT JOIN #TongHopLog AS l ON l.RowId = n.RowId
    LEFT JOIN #NghiPhep AS np ON np.RowId = n.RowId
    LEFT JOIN #PhanCongNghi AS pcn ON pcn.RowId = n.RowId;

    SELECT
        b.*,
        CASE
            WHEN b.SoLuotQuet < 2 OR b.LogDau >= b.LogCuoi THEN NULL
            WHEN b.SoLogVao = 1 AND b.SoLogRa = 1
                 AND b.GioVaoTheoSuKien < b.GioRaTheoSuKien
                THEN b.GioVaoTheoSuKien
            ELSE b.LogDau
        END AS GioVaoDuKien,
        CASE
            WHEN b.SoLuotQuet < 2 OR b.LogDau >= b.LogCuoi THEN NULL
            WHEN b.SoLogVao = 1 AND b.SoLogRa = 1
                 AND b.GioVaoTheoSuKien < b.GioRaTheoSuKien
                THEN b.GioRaTheoSuKien
            ELSE b.LogCuoi
        END AS GioRaDuKien
    INTO #NguonTinh
    FROM #NguonNgay AS b;

    SELECT
        b.RowId,
        b.KyChamCongId,
        b.NgayChamCong,
        b.MaNhanVien,
        b.MaBoPhan,
        b.BangCaId,
        b.MaCa,
        b.ThoiGianBatDauCa,
        b.ThoiGianKetThucCa,
        CONVERT(TIME(0), b.ThoiGianBatDauCa) AS GioBatDauCa,
        CONVERT(TIME(0), b.ThoiGianKetThucCa) AS GioKetThucCa,
        -- Preserve the existing 480-minute value until payroll policy is approved.
        CONVERT(INT, CASE WHEN b.SoPhanCong = 1 AND b.CoCaKhongHopLe = 0 THEN 480 ELSE 0 END) AS SoPhutCongChuan,
        CONVERT(INT, CASE WHEN b.SoPhanCong = 1 AND b.CoCaKhongHopLe = 0 THEN b.SoPhutNghiGiuaCa ELSE 0 END) AS SoPhutNghiGiuaCa,
        CASE WHEN b.SoPhanCong = 1 THEN b.GioVaoDuKien
             WHEN b.SoPhanCong = 0 THEN b.LogDau END AS GioVaoThucTe,
        CASE WHEN b.SoPhanCong = 1 THEN b.GioRaDuKien
             WHEN b.SoPhanCong = 0 AND b.SoLuotQuet >= 2 THEN b.LogCuoi END AS GioRaThucTe,
        CONVERT(INT, CASE
            WHEN b.SoPhanCong = 1 AND b.CoCaKhongHopLe = 0
             AND b.GioVaoDuKien > b.ThoiGianBatDauCa
            THEN DATEDIFF(MINUTE, b.ThoiGianBatDauCa, b.GioVaoDuKien)
            ELSE 0 END) AS SoPhutDiTre,
        CONVERT(INT, CASE
            WHEN b.SoPhanCong = 1 AND b.CoCaKhongHopLe = 0
             AND b.GioRaDuKien < b.ThoiGianKetThucCa
            THEN DATEDIFF(MINUTE, b.GioRaDuKien, b.ThoiGianKetThucCa)
            ELSE 0 END) AS SoPhutVeSom,
        CONVERT(INT, CASE
            WHEN b.SoPhanCong = 1 AND b.CoCaKhongHopLe = 0
             AND b.GioVaoDuKien < b.GioRaDuKien
            THEN CASE
                WHEN DATEDIFF(MINUTE, b.GioVaoDuKien, b.GioRaDuKien) > b.SoPhutNghiGiuaCa
                THEN DATEDIFF(MINUTE, b.GioVaoDuKien, b.GioRaDuKien) - b.SoPhutNghiGiuaCa
                ELSE 0 END
            ELSE 0 END) AS SoPhutLamViecThucTe,
        CONVERT(INT, b.SoLuotQuet) AS SoLuotQuet,
        CONVERT(BIT, CASE
            WHEN b.SoPhanCong = 1
             AND CONVERT(DATE, b.ThoiGianKetThucCa) > CONVERT(DATE, b.ThoiGianBatDauCa)
            THEN 1 ELSE 0 END) AS QuaDem,
        b.LaNgayLe,
        b.CoNghiPhep,
        b.MaLoaiNghiPhep,
        CONVERT(VARCHAR(20), 'CAN_KIEM_TRA') AS TrangThaiChamCong,
        CONVERT(INT, CASE
            WHEN b.SoPhanCong <> 1 OR b.CoCaKhongHopLe = 1
              OR b.SoLuotQuet < 2 OR b.GioVaoDuKien IS NULL OR b.GioRaDuKien IS NULL
              OR b.GioVaoDuKien >= b.GioRaDuKien
            THEN 0
            ELSE
                CASE
                    WHEN DATEDIFF(MINUTE,
                        CASE WHEN b.GioVaoDuKien > b.ThoiGianBatDauCa
                             THEN b.GioVaoDuKien ELSE b.ThoiGianBatDauCa END,
                        CASE WHEN b.GioRaDuKien < b.ThoiGianKetThucCa
                             THEN b.GioRaDuKien ELSE b.ThoiGianKetThucCa END) <= b.SoPhutNghiGiuaCa
                    THEN 0
                    WHEN DATEDIFF(MINUTE,
                        CASE WHEN b.GioVaoDuKien > b.ThoiGianBatDauCa
                             THEN b.GioVaoDuKien ELSE b.ThoiGianBatDauCa END,
                        CASE WHEN b.GioRaDuKien < b.ThoiGianKetThucCa
                             THEN b.GioRaDuKien ELSE b.ThoiGianKetThucCa END) - b.SoPhutNghiGiuaCa > 480
                    THEN 480
                    ELSE DATEDIFF(MINUTE,
                        CASE WHEN b.GioVaoDuKien > b.ThoiGianBatDauCa
                             THEN b.GioVaoDuKien ELSE b.ThoiGianBatDauCa END,
                        CASE WHEN b.GioRaDuKien < b.ThoiGianKetThucCa
                             THEN b.GioRaDuKien ELSE b.ThoiGianKetThucCa END) - b.SoPhutNghiGiuaCa
                END
            END) AS SoPhutCongHopLe,
        CONVERT(INT, 0) AS SoPhutTangCa,
        CONVERT(INT, 0) AS SoPhutTangCaDuyet,
        CONVERT(INT, CASE
            WHEN b.SoPhanCong = 1 AND b.CoCaKhongHopLe = 0
             AND CONVERT(DATE, b.ThoiGianKetThucCa) > CONVERT(DATE, b.ThoiGianBatDauCa)
             AND b.GioVaoDuKien IS NOT NULL AND b.GioRaDuKien IS NOT NULL
            THEN
                CASE
                    WHEN
                        (CASE WHEN b.GioRaDuKien < b.ThoiGianKetThucCa
                              THEN b.GioRaDuKien ELSE b.ThoiGianKetThucCa END)
                        >
                        (CASE WHEN b.GioVaoDuKien >
                                  DATEADD(DAY, 1, CONVERT(DATETIME2(3), CONVERT(DATE, b.ThoiGianBatDauCa)))
                              THEN b.GioVaoDuKien
                              ELSE DATEADD(DAY, 1, CONVERT(DATETIME2(3), CONVERT(DATE, b.ThoiGianBatDauCa))) END)
                    THEN DATEDIFF(MINUTE,
                        CASE WHEN b.GioVaoDuKien >
                                  DATEADD(DAY, 1, CONVERT(DATETIME2(3), CONVERT(DATE, b.ThoiGianBatDauCa)))
                             THEN b.GioVaoDuKien
                             ELSE DATEADD(DAY, 1, CONVERT(DATETIME2(3), CONVERT(DATE, b.ThoiGianBatDauCa))) END,
                        CASE WHEN b.GioRaDuKien < b.ThoiGianKetThucCa
                             THEN b.GioRaDuKien ELSE b.ThoiGianKetThucCa END)
                    ELSE 0
                END
            ELSE 0 END) AS SoPhutQuaDem,
        CONVERT(BIT, ISNULL(t.IsLocked, 0)) AS IsLocked,
        t.GhiChu,
        @CalculatedAt AS CalculatedAt,
        COALESCE(t.CreatedAt, @CalculatedAt) AS CreatedAt,
        CASE WHEN t.IsLocked = 1 THEN t.UpdatedAt ELSE @CalculatedAt END AS UpdatedAt,
        CASE WHEN t.Id IS NULL THEN 1
             WHEN t.IsLocked = 1 THEN ISNULL(t.KiemTraLanThu, 0)
             ELSE ISNULL(t.KiemTraLanThu, 0) + 1 END AS KiemTraLanThu,
        CASE WHEN t.IsLocked = 1 THEN t.NgayKiemTraLanCuoi
             ELSE @CalculatedAt END AS NgayKiemTraLanCuoi,
        t.DieuChinhLogRefId,
        t.YeuCauDoiCaRefId,
        CONVERT(BIT, CASE WHEN t.Id IS NULL THEN 0 ELSE 1 END) AS DaTonTai,
        b.SoPhanCong,
        b.SoLogVao,
        b.SoLogRa,
        b.SoLogKhongPhanLoai,
        b.SoLogNgoaiCuaSoCa,
        b.SoLichSuBoPhan,
        b.SoBoPhanHieuLuc,
        b.CoCaKhongHopLe,
        b.CoLechBoPhan
    INTO #KetQua
    FROM #NguonTinh AS b
    LEFT JOIN dbo.BangChamCongNgay AS t
        ON t.KyChamCongId = b.KyChamCongId
       AND t.MaNhanVien = b.MaNhanVien
       AND t.NgayChamCong = b.NgayChamCong;

    UPDATE #KetQua
    SET SoPhutTangCa = CASE
            WHEN SoPhutLamViecThucTe > SoPhutCongHopLe
            THEN SoPhutLamViecThucTe - SoPhutCongHopLe
            ELSE 0 END,
        TrangThaiChamCong = CASE
            WHEN SoLichSuBoPhan = 0 OR SoBoPhanHieuLuc <> 1
              OR CoLechBoPhan = 1 OR CoCaKhongHopLe = 1
            THEN 'CAN_KIEM_TRA'
            WHEN SoPhanCong <> 1
            THEN 'CAN_KIEM_TRA'
            WHEN SoLuotQuet < 2 OR GioVaoThucTe IS NULL OR GioRaThucTe IS NULL
              OR GioVaoThucTe >= GioRaThucTe
            THEN 'CAN_KIEM_TRA'
            WHEN SoLogVao <> 1 OR SoLogRa <> 1 OR SoLogKhongPhanLoai > 0
              OR SoLogNgoaiCuaSoCa > 0
            THEN 'CAN_KIEM_TRA'
            WHEN CoNghiPhep = 1 OR LaNgayLe = 1
            THEN 'CAN_KIEM_TRA'
            WHEN SoPhutDiTre > 0 OR SoPhutVeSom > 0
            THEN 'CAN_KIEM_TRA'
            ELSE 'BINH_THUONG' END;

    CREATE UNIQUE CLUSTERED INDEX CX_KetQua_NhanVienNgay
        ON #KetQua(KyChamCongId, MaNhanVien, NgayChamCong);

    IF @Debug = 1
    BEGIN
        SET @StepRows = (SELECT COUNT_BIG(*) FROM #KetQua);
        SET @LogMessage = CONCAT(N'[BCCN] #KetQua=', @StepRows);
        RAISERROR(N'%s', 10, 1, @LogMessage) WITH NOWAIT;
        INSERT #DebugLog(Buoc, SoDong, ThoiGianMs, ChiTiet)
        VALUES(N'TINH_CONG', @StepRows, DATEDIFF_BIG(MILLISECOND, @StepAt, SYSDATETIME()),
               N'Đã tạo một dòng theo nhân viên-ngày; multi-ca và thiếu căn cứ được giữ ở trạng thái cần kiểm tra.');
        INSERT #DebugLog(Buoc, SoDong, ChiTiet)
        SELECT N'TRANG_THAI', COUNT_BIG(*), TrangThaiChamCong
        FROM #KetQua
        GROUP BY TrangThaiChamCong;
        SET @StepAt = SYSDATETIME();
    END;

    IF @PreviewOnly = 1
    BEGIN
        SELECT *
        FROM #KetQua
        ORDER BY MaNhanVien, NgayChamCong;

        IF @Debug = 1
        BEGIN
            INSERT #DebugLog(Buoc, ThoiGianMs, ChiTiet)
            VALUES(N'END_PREVIEW', DATEDIFF_BIG(MILLISECOND, @StartedAt, SYSDATETIME()),
                   N'Không ghi BangChamCongNgay.');
            SELECT * FROM #DebugLog ORDER BY ThuTu;
        END;
        RETURN;
    END;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @LockResult INT;
        DECLARE @LockResource NVARCHAR(255) =
            CONCAT(N'HRMS_BCCN_', @KyChamCongId, N'_WRITE');

        EXEC @LockResult = sys.sp_getapplock
            @Resource = @LockResource,
            @LockMode = 'Exclusive',
            @LockOwner = 'Transaction',
            @LockTimeout = 30000;

        IF @LockResult < 0
            THROW 52107, N'Không lấy được khóa tính công cho kỳ.', 1;

        SELECT @TrangThaiKy = ky.TrangThai
        FROM dbo.KyChamCong AS ky WITH (UPDLOCK, HOLDLOCK)
        WHERE ky.Id = @KyChamCongId;

        IF @TrangThaiKy IS NULL OR @TrangThaiKy NOT IN ('O', 'R')
            THROW 52108, N'Kỳ đã đóng, khóa hoặc không còn ở trạng thái được phép tính.', 1;

        UPDATE t
        SET
            t.MaBoPhan = s.MaBoPhan,
            t.BangCaId = s.BangCaId,
            t.MaCa = s.MaCa,
            t.ThoiGianBatDauCa = s.ThoiGianBatDauCa,
            t.ThoiGianKetThucCa = s.ThoiGianKetThucCa,
            t.GioBatDauCa = s.GioBatDauCa,
            t.GioKetThucCa = s.GioKetThucCa,
            t.GioVaoThucTe = s.GioVaoThucTe,
            t.GioRaThucTe = s.GioRaThucTe,
            t.SoPhutCongChuan = s.SoPhutCongChuan,
            t.SoPhutNghiGiuaCa = s.SoPhutNghiGiuaCa,
            t.SoPhutDiTre = s.SoPhutDiTre,
            t.SoPhutVeSom = s.SoPhutVeSom,
            t.SoPhutLamViecThucTe = s.SoPhutLamViecThucTe,
            t.SoLuotQuet = s.SoLuotQuet,
            t.SoPhutCongHopLe = s.SoPhutCongHopLe,
            t.SoPhutTangCa = s.SoPhutTangCa,
            t.SoPhutQuaDem = s.SoPhutQuaDem,
            t.QuaDem = s.QuaDem,
            t.MaLoaiNghiPhep = s.MaLoaiNghiPhep,
            t.TrangThaiChamCong = s.TrangThaiChamCong,
            t.CalculatedAt = @CalculatedAt,
            t.UpdatedAt = @CalculatedAt,
            t.KiemTraLanThu = ISNULL(t.KiemTraLanThu, 0) + 1,
            t.NgayKiemTraLanCuoi = @CalculatedAt
        FROM dbo.BangChamCongNgay AS t WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN #KetQua AS s
            ON s.KyChamCongId = t.KyChamCongId
           AND s.MaNhanVien = t.MaNhanVien
           AND s.NgayChamCong = t.NgayChamCong
        WHERE t.IsLocked = 0;

        DECLARE @Updated INT = @@ROWCOUNT;

        INSERT dbo.BangChamCongNgay
        (
            KyChamCongId, NgayChamCong, MaNhanVien, MaBoPhan, BangCaId, MaCa,
            GioBatDauCa, GioKetThucCa, ThoiGianBatDauCa, ThoiGianKetThucCa,
            GioVaoThucTe, GioRaThucTe, SoPhutCongChuan, SoPhutNghiGiuaCa,
            SoLuotQuet, SoPhutDiTre, SoPhutVeSom, SoPhutLamViecThucTe,
            SoPhutCongHopLe, SoPhutTangCa, SoPhutTangCaDuyet, SoPhutQuaDem,
            QuaDem, MaLoaiNghiPhep, TrangThaiChamCong, IsLocked, GhiChu,
            CalculatedAt, CreatedAt, UpdatedAt, KiemTraLanThu, NgayKiemTraLanCuoi
        )
        SELECT
            s.KyChamCongId, s.NgayChamCong, s.MaNhanVien, s.MaBoPhan, s.BangCaId, s.MaCa,
            s.GioBatDauCa, s.GioKetThucCa, s.ThoiGianBatDauCa, s.ThoiGianKetThucCa,
            s.GioVaoThucTe, s.GioRaThucTe, s.SoPhutCongChuan, s.SoPhutNghiGiuaCa,
            s.SoLuotQuet, s.SoPhutDiTre, s.SoPhutVeSom, s.SoPhutLamViecThucTe,
            s.SoPhutCongHopLe, s.SoPhutTangCa, 0, s.SoPhutQuaDem,
            s.QuaDem, s.MaLoaiNghiPhep, s.TrangThaiChamCong, 0, NULL,
            @CalculatedAt, @CalculatedAt, @CalculatedAt, 1, @CalculatedAt
        FROM #KetQua AS s
        WHERE NOT EXISTS
        (
            SELECT 1
            FROM dbo.BangChamCongNgay AS t WITH (UPDLOCK, HOLDLOCK)
            WHERE t.KyChamCongId = s.KyChamCongId
              AND t.MaNhanVien = s.MaNhanVien
              AND t.NgayChamCong = s.NgayChamCong
        );

        DECLARE @Inserted INT = @@ROWCOUNT;
        DECLARE @SkippedLocked BIGINT =
        (
            SELECT COUNT_BIG(*)
            FROM #KetQua AS s
            INNER JOIN dbo.BangChamCongNgay AS t
                ON t.KyChamCongId = s.KyChamCongId
               AND t.MaNhanVien = s.MaNhanVien
               AND t.NgayChamCong = s.NgayChamCong
            WHERE t.IsLocked = 1
        );

        COMMIT TRANSACTION;

        SELECT
            COUNT_BIG(*) AS TongDongTinh,
            @Inserted AS SoDongThemMoi,
            @Updated AS SoDongCapNhat,
            SUM(CASE WHEN SoPhanCong > 0 AND SoLuotQuet < 2 THEN 1 ELSE 0 END) AS SoDongThieuLog,
            SUM(CASE WHEN LaNgayLe = 1 THEN 1 ELSE 0 END) AS SoDongNgayLe,
            SUM(CASE WHEN CoNghiPhep = 1 THEN 1 ELSE 0 END) AS SoDongNghiPhep,
            SUM(CASE WHEN SoPhanCong > 0 THEN 1 ELSE 0 END) AS SoDongCoPhanCa,
            SUM(CASE WHEN SoPhanCong = 0 THEN 1 ELSE 0 END) AS SoDongKhongPhanCa,
            SUM(CASE WHEN SoLuotQuet > 0 THEN 1 ELSE 0 END) AS SoDongCoLog,
            SUM(CASE WHEN SoLuotQuet = 0 THEN 1 ELSE 0 END) AS SoDongKhongLog,
            SUM(CASE WHEN CoNghiPhep = 1 AND SoLuotQuet > 0 THEN 1 ELSE 0 END) AS SoDongPhepVaLog,
            SUM(CASE WHEN TrangThaiChamCong = 'CAN_KIEM_TRA' THEN 1 ELSE 0 END) AS SoDongCanKiemTra,
            SUM(CASE WHEN TrangThaiChamCong = 'BINH_THUONG' THEN 1 ELSE 0 END) AS SoDongBinhThuong,
            @SkippedLocked AS SoDongBoQuaDaKhoa,
            SUM(CASE WHEN SoLichSuBoPhan = 0 THEN 1 ELSE 0 END) AS SoDongThieuLichSuBoPhan,
            DATEDIFF_BIG(MILLISECOND, @StartedAt, SYSDATETIME()) AS ThoiGianMs
        FROM #KetQua;

        IF @Debug = 1
        BEGIN
            INSERT #DebugLog(Buoc, ThoiGianMs, ChiTiet)
            VALUES(N'END_WRITE', DATEDIFF_BIG(MILLISECOND, @StartedAt, SYSDATETIME()),
                   N'Đã ghi transaction; kỳ được khóa trong transaction và các cột audit được cập nhật.');
            SELECT * FROM #DebugLog ORDER BY ThuTu;
        END;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        SET @LogMessage = CONCAT(N'[BCCN] ERROR ', ERROR_NUMBER(),
            N' line ', ERROR_LINE(), N': ', LEFT(ERROR_MESSAGE(), 1500));
        RAISERROR(N'%s', 10, 1, @LogMessage) WITH NOWAIT;
        THROW;
    END CATCH;
END;
GO
