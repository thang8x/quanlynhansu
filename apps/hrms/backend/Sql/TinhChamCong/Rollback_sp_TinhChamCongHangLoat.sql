USE [HRMS];
GO

-- Restores the procedure definition captured before the coverage-first update.
-- This intentionally restores the old schedule-only behavior.
IF EXISTS
(
    SELECT 1
    FROM dbo.BangChamCongNgay
    WHERE NgayKiemTraLanCuoi IS NOT NULL
      AND CONVERT(TIME(3), NgayKiemTraLanCuoi) <> CONVERT(TIME(3), '00:00:00.000')
)
    THROW 52130, N'Rollback stopped: audit timestamps contain time values and cannot be converted to date without loss.', 1;
GO

ALTER TABLE dbo.BangChamCongNgay
    ALTER COLUMN NgayKiemTraLanCuoi date NULL;
GO
/* UPDATED: full BangChamCongNgay column mapping.
   Existing rules retained: 480 standard minutes; break from CaLamViec.SoPhutNghi.
   Missing logs write zero worked minutes, not NULL, to match NOT NULL target.
   Approved OT and manual notes are preserved on recalculation.
   Preview has proposed values; approved OT/manual metadata may differ on existing rows.
*/
/* HRMS - SET-BASED BATCH ATTENDANCE CALCULATION
   Companion to dbo.sp_TinhBangChamCongNgay (individual/filtered calculation).
   Verify real schemas, holiday/leave date ranges and shift mapping before production use.
   Designed for one assignment per employee per day; no implicit payroll or approved OT.
*/
ALTER PROCEDURE [dbo].[sp_TinhChamCongHangLoat]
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
    DECLARE @StartedAt DATETIME2(3) = SYSDATETIME(), @StepAt DATETIME2(3) = SYSDATETIME();
    DECLARE @LogMessage NVARCHAR(2047), @StepRows BIGINT;
    DECLARE @CalculatedAt DATETIME2(0) = SYSDATETIME();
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

    IF @SoPhutChoPhepTruoc NOT BETWEEN 0 AND 1440 OR @SoPhutChoPhepSau NOT BETWEEN 0 AND 1440
        THROW 52001, N'Khoảng thời gian ghép log không hợp lệ.', 1;

    DECLARE @TuNgay DATE, @DenNgay DATE;
    SELECT @TuNgay = k.TuNgay, @DenNgay = k.DenNgay
    FROM dbo.KyChamCong AS k WHERE k.Id = @KyChamCongId;
    IF @TuNgay IS NULL OR @DenNgay IS NULL OR @TuNgay > @DenNgay
        THROW 52002, N'Kỳ chấm công không hợp lệ.', 1;

    IF @Debug = 1
    BEGIN
        INSERT #DebugLog(Buoc, ThoiGianMs, ChiTiet)
        VALUES(N'KY_CHAM_CONG', DATEDIFF_BIG(MILLISECOND,@StepAt,SYSDATETIME()),
               CONCAT(CONVERT(VARCHAR(10),@TuNgay,120), N' -> ', CONVERT(VARCHAR(10),@DenNgay,120)));
        SET @StepAt = SYSDATETIME();
    END;

    /* One daily result per employee: stop instead of losing multiple assignments. */
    IF EXISTS (
        SELECT 1 FROM dbo.PhanCongCa AS pc
        WHERE pc.NgayLamViec >= @TuNgay AND pc.NgayLamViec <= @DenNgay
          AND (@MaBoPhan IS NULL OR pc.MaBoPhan = @MaBoPhan)
        GROUP BY pc.MaNhanVien, pc.NgayLamViec HAVING COUNT_BIG(*) > 1
    ) THROW 52003, N'Có nhân viên nhiều phân công cùng ngày; cần quy tắc tổng hợp riêng.', 1;

    SELECT pc.Id AS BangCaId, pc.MaNhanVien, pc.MaBoPhan,
           pc.NgayLamViec AS NgayChamCong, pc.MaCa, pc.MaLoaiNghiPhep,
           CONVERT(DATETIME2(0), pc.ThoiGianBatDau) AS ThoiGianBatDauCa,
           CONVERT(DATETIME2(0), pc.ThoiGianKetThuc) AS ThoiGianKetThucCa,
           CONVERT(INT, ISNULL(c.SoPhutNghi, 0)) AS SoPhutNghiGiuaCa,
           DATEADD(MINUTE, -@SoPhutChoPhepTruoc, CONVERT(DATETIME2(0),pc.ThoiGianBatDau)) AS CuaSoTu,
           DATEADD(MINUTE,  @SoPhutChoPhepSau, CONVERT(DATETIME2(0),pc.ThoiGianKetThuc)) AS CuaSoDen,
           CONVERT(BIT,
    CASE
        WHEN pc.ThoiGianBatDau =
             CAST(pc.NgayLamViec AS DATETIME)
         AND pc.ThoiGianKetThuc =
             CAST(pc.NgayLamViec AS DATETIME)
        THEN 1
        ELSE 0
    END
) AS LaNgayNghi
    INTO #Ca
    FROM dbo.PhanCongCa AS pc
    LEFT JOIN dbo.CaLamViec AS c ON c.MaCa = pc.MaCa
    WHERE pc.NgayLamViec >= @TuNgay AND pc.NgayLamViec <= @DenNgay
      AND (@MaBoPhan IS NULL OR pc.MaBoPhan = @MaBoPhan);

    IF @Debug = 1
    BEGIN
        SET @StepRows = (SELECT COUNT_BIG(*) FROM #Ca);
        SET @LogMessage = CONCAT(N'[BCCN] #Ca=', @StepRows);
        RAISERROR(N'%s',10,1,@LogMessage) WITH NOWAIT;
        INSERT #DebugLog(Buoc,SoDong,ThoiGianMs,ChiTiet)
        VALUES(N'TAO_CA',@StepRows,DATEDIFF_BIG(MILLISECOND,@StepAt,SYSDATETIME()),
               N'Số ca phân công trong kỳ (không quét bảng log gốc để đếm)');
        SET @StepAt = SYSDATETIME();
    END;

    CREATE UNIQUE CLUSTERED INDEX CX_Ca ON #Ca (MaNhanVien, NgayChamCong);
    CREATE NONCLUSTERED INDEX IX_Ca_Ghep ON #Ca (MaNhanVien, CuaSoTu, CuaSoDen) INCLUDE (BangCaId,ThoiGianBatDauCa);

    IF EXISTS (SELECT 1 FROM #Ca WHERE LaNgayNghi = 0 AND ( ThoiGianBatDauCa IS NULL OR ThoiGianKetThucCa IS NULL
        OR ThoiGianKetThucCa <= ThoiGianBatDauCa ))
        THROW 52004, N'Có ca thiếu hoặc sai thời gian bắt đầu/kết thúc.', 1;

    /* One bounded source read, instead of a correlated aggregate for every employee/shift.
       Source must have MaNhanVien and ThoiGianQuet; inspect actual execution plan.
       Stable raw event key Id prevents the same scan from being assigned to two overlapping windows.
       If Id is not unique or not present, adjust this section to the actual event PK.
    */
    DECLARE @MinScan DATETIME2(0), @MaxScan DATETIME2(0);
    SELECT @MinScan = MIN(CuaSoTu), @MaxScan = MAX(CuaSoDen) FROM #Ca;

    CREATE TABLE #GhepLog
    (
        BangCaId BIGINT NOT NULL,
        LogId BIGINT NOT NULL,
        ThoiGianQuet DATETIME2(0) NOT NULL
    );

    IF @MinScan IS NOT NULL
    BEGIN
        ;WITH Candidate AS
        (
            SELECT c.BangCaId, d.Id AS LogId,
                   CONVERT(DATETIME2(0), d.ThoiGianQuet) AS ThoiGianQuet,
                   ROW_NUMBER() OVER
                   (
                       PARTITION BY d.Id
                       ORDER BY
                           CASE WHEN d.ThoiGianQuet BETWEEN c.ThoiGianBatDauCa AND c.ThoiGianKetThucCa THEN 0 ELSE 1 END,
                           CASE WHEN d.ThoiGianQuet < c.ThoiGianBatDauCa
                                THEN DATEDIFF(SECOND, d.ThoiGianQuet, c.ThoiGianBatDauCa)
                                WHEN d.ThoiGianQuet > c.ThoiGianKetThucCa
                                THEN DATEDIFF(SECOND, c.ThoiGianKetThucCa, d.ThoiGianQuet)
                                ELSE 0 END,
                           c.ThoiGianBatDauCa, c.BangCaId
                   ) AS rn
            FROM dbo.DuLieuChamCongGoc AS d
            INNER JOIN #Ca AS c
                ON c.MaNhanVien = d.MaNhanVien
               AND d.ThoiGianQuet >= c.CuaSoTu
               AND d.ThoiGianQuet <= c.CuaSoDen
            WHERE d.ThoiGianQuet >= @MinScan AND d.ThoiGianQuet <= @MaxScan
        )
        INSERT #GhepLog (BangCaId, LogId, ThoiGianQuet)
        SELECT BangCaId, LogId, ThoiGianQuet FROM Candidate WHERE rn = 1;
    END;

    IF @Debug = 1
    BEGIN
        SET @StepRows = (SELECT COUNT_BIG(*) FROM #GhepLog);
        SET @LogMessage = CONCAT(N'[BCCN] #GhepLog=', @StepRows,
            N'; ScanWindow=', CONVERT(VARCHAR(19),@MinScan,120), N' -> ',
            CONVERT(VARCHAR(19),@MaxScan,120));
        RAISERROR(N'%s',10,1,@LogMessage) WITH NOWAIT;
        INSERT #DebugLog(Buoc,SoDong,ThoiGianMs,ChiTiet)
        VALUES(N'GHEP_LOG',@StepRows,DATEDIFF_BIG(MILLISECOND,@StepAt,SYSDATETIME()),@LogMessage);
        SET @StepAt = SYSDATETIME();
    END;

    CREATE CLUSTERED INDEX CX_GhepLog ON #GhepLog (BangCaId, ThoiGianQuet);

    SELECT BangCaId,
           MIN(ThoiGianQuet) AS LogDau,
           MAX(ThoiGianQuet) AS LogCuoi,
           COUNT_BIG(*) AS SoLuotQuet
    INTO #TongHopLog
    FROM #GhepLog
    GROUP BY BangCaId;
    IF @Debug = 1
    BEGIN
        SET @StepRows = (SELECT COUNT_BIG(*) FROM #TongHopLog);
        INSERT #DebugLog(Buoc,SoDong,ThoiGianMs)
        VALUES(N'TONG_HOP_LOG',@StepRows,DATEDIFF_BIG(MILLISECOND,@StepAt,SYSDATETIME()));
        SET @StepAt = SYSDATETIME();
    END;

    CREATE UNIQUE CLUSTERED INDEX CX_TongHopLog ON #TongHopLog (BangCaId);

    SELECT @KyChamCongId AS KyChamCongId, c.NgayChamCong, c.MaNhanVien, c.MaBoPhan,
           c.BangCaId, c.MaCa, c.ThoiGianBatDauCa, c.ThoiGianKetThucCa,
           CONVERT(TIME(0), c.ThoiGianBatDauCa) AS GioBatDauCa,
           CONVERT(TIME(0), c.ThoiGianKetThucCa) AS GioKetThucCa,
           CAST(480 AS INT) AS SoPhutCongChuan,
           c.SoPhutNghiGiuaCa,
           CASE WHEN l.SoLuotQuet >= 2 AND l.LogDau < l.LogCuoi THEN l.LogDau END AS GioVaoThucTe,
           CASE WHEN l.SoLuotQuet >= 2 AND l.LogDau < l.LogCuoi THEN l.LogCuoi END AS GioRaThucTe,
           CASE WHEN l.SoLuotQuet >= 2 AND l.LogDau < l.LogCuoi AND l.LogDau > c.ThoiGianBatDauCa
                THEN DATEDIFF(MINUTE, c.ThoiGianBatDauCa, l.LogDau) ELSE 0 END AS SoPhutDiTre,
           CASE WHEN l.SoLuotQuet >= 2 AND l.LogDau < l.LogCuoi AND l.LogCuoi < c.ThoiGianKetThucCa
                THEN DATEDIFF(MINUTE, l.LogCuoi, c.ThoiGianKetThucCa) ELSE 0 END AS SoPhutVeSom,
           CASE WHEN l.SoLuotQuet >= 2 AND l.LogDau < l.LogCuoi
                THEN CASE WHEN DATEDIFF(MINUTE, l.LogDau, l.LogCuoi) > c.SoPhutNghiGiuaCa
                          THEN DATEDIFF(MINUTE, l.LogDau, l.LogCuoi) - c.SoPhutNghiGiuaCa ELSE 0 END ELSE 0 END
                AS SoPhutLamViecThucTe,
           CONVERT(INT, ISNULL(l.SoLuotQuet, 0)) AS SoLuotQuet,
           CONVERT(BIT, CASE WHEN CONVERT(DATE,c.ThoiGianKetThucCa) > CONVERT(DATE,c.ThoiGianBatDauCa) THEN 1 ELSE 0 END) AS QuaDem,
           CONVERT(BIT, CASE WHEN EXISTS (SELECT 1 FROM dbo.NgayLe nl
                        WHERE c.NgayChamCong BETWEEN nl.TuNgay AND nl.DenNgay) THEN 1 ELSE 0 END) AS LaNgayLe,
           CONVERT(BIT, CASE WHEN c.MaLoaiNghiPhep IS NOT NULL OR EXISTS
                        (SELECT 1 FROM dbo.NhanVienNghiPhep np
                         WHERE np.MaNhanVien = c.MaNhanVien AND c.NgayChamCong BETWEEN np.TuNgay AND np.DenNgay)
                        THEN 1 ELSE 0 END) AS CoNghiPhep,
           c.MaLoaiNghiPhep,
           CONVERT(VARCHAR(20), CASE WHEN ISNULL(l.SoLuotQuet,0) = 0 THEN 'KHONG_LOG'
                       WHEN l.SoLuotQuet < 2 OR l.LogDau = l.LogCuoi THEN 'THIEU_LOG'
                       ELSE 'DU_LOG' END) AS TrangThaiChamCong
    INTO #KetQua
    FROM #Ca AS c
    LEFT JOIN #TongHopLog AS l ON l.BangCaId = c.BangCaId;

    /* Cong hop le: giao khoang quet voi ca, tru nghi, toi da cong chuan.
       Tang ca: phan phut thuc te vuot cong hop le, chi la de xuat chua duyet.
       SoPhutQuaDem o ban nay la phut lam trong ca sau 00:00 cua ngay bat dau;
       KHONG phai so phut lam dem theo khung 22:00-06:00.
       Cac quy tac nay can duoc doi neu doanh nghiep ap dung cach tinh khac. */
    ALTER TABLE #KetQua ADD
        SoPhutCongHopLe INT NOT NULL DEFAULT (0),
        SoPhutTangCa INT NOT NULL DEFAULT (0),
        SoPhutTangCaDuyet INT NOT NULL DEFAULT (0),
        SoPhutQuaDem INT NOT NULL DEFAULT (0),
        IsLocked BIT NOT NULL DEFAULT (0),
        GhiChu NVARCHAR(500) NULL,
        CalculatedAt DATETIME2(0) NULL,
        CreatedAt DATETIME2(0) NULL,
        UpdatedAt DATETIME2(0) NULL;

    UPDATE k
       SET SoPhutCongHopLe = CASE
               WHEN p.PhutTrongCa <= k.SoPhutNghiGiuaCa THEN 0
               WHEN p.PhutTrongCa - k.SoPhutNghiGiuaCa > k.SoPhutCongChuan
                   THEN k.SoPhutCongChuan
               ELSE p.PhutTrongCa - k.SoPhutNghiGiuaCa END,
           -- Phut qua dem la thoi gian gop, chua phan bo 60 phut nghi.
           SoPhutQuaDem = CASE
               WHEN k.QuaDem = 1 AND x.DenLuc > n.TuLuc
               THEN DATEDIFF(SECOND, n.TuLuc, x.DenLuc) / 60
               ELSE 0 END,
           CalculatedAt = @CalculatedAt,
           CreatedAt = @CalculatedAt,
           UpdatedAt = @CalculatedAt
    FROM #KetQua AS k
    CROSS APPLY (SELECT
        CASE WHEN k.GioVaoThucTe > k.ThoiGianBatDauCa
             THEN k.GioVaoThucTe ELSE k.ThoiGianBatDauCa END AS TuLuc,
        CASE WHEN k.GioRaThucTe < k.ThoiGianKetThucCa
             THEN k.GioRaThucTe ELSE k.ThoiGianKetThucCa END AS DenLuc
    ) AS x
    CROSS APPLY (SELECT CASE
        WHEN k.TrangThaiChamCong = 'DU_LOG' AND x.DenLuc > x.TuLuc
        THEN DATEDIFF(SECOND, x.TuLuc, x.DenLuc) / 60
        ELSE 0 END AS PhutTrongCa) AS p
    CROSS APPLY (SELECT CASE
        WHEN x.TuLuc > DATEADD(DAY, 1, CONVERT(DATETIME2(0), CONVERT(DATE, k.ThoiGianBatDauCa)))
        THEN x.TuLuc
        ELSE DATEADD(DAY, 1, CONVERT(DATETIME2(0), CONVERT(DATE, k.ThoiGianBatDauCa)))
        END AS TuLuc) AS n;

    UPDATE #KetQua
       SET SoPhutTangCa = CASE
               WHEN TrangThaiChamCong = 'DU_LOG'
                AND SoPhutLamViecThucTe > SoPhutCongHopLe
               THEN SoPhutLamViecThucTe - SoPhutCongHopLe
               ELSE 0 END,
           SoPhutQuaDem = CASE WHEN TrangThaiChamCong = 'DU_LOG'
                               THEN SoPhutQuaDem ELSE 0 END;

    IF @Debug = 1
    BEGIN
        SET @StepRows = (SELECT COUNT_BIG(*) FROM #KetQua);
        SET @LogMessage = CONCAT(N'[BCCN] #KetQua=', @StepRows);
        RAISERROR(N'%s',10,1,@LogMessage) WITH NOWAIT;
        INSERT #DebugLog(Buoc,SoDong,ThoiGianMs)
        VALUES(N'TINH_CONG',@StepRows,DATEDIFF_BIG(MILLISECOND,@StepAt,SYSDATETIME()));
        INSERT #DebugLog(Buoc,SoDong,ChiTiet)
        SELECT N'TRANG_THAI',COUNT_BIG(*),TrangThaiChamCong
        FROM #KetQua GROUP BY TrangThaiChamCong;
        SET @StepAt = SYSDATETIME();
    END;

    CREATE UNIQUE CLUSTERED INDEX CX_KetQua ON #KetQua (KyChamCongId, MaNhanVien, NgayChamCong);

    IF @PreviewOnly = 1
    BEGIN
        SELECT * FROM #KetQua ORDER BY MaNhanVien, NgayChamCong;
        IF @Debug = 1
        BEGIN
            INSERT #DebugLog(Buoc,ThoiGianMs,ChiTiet)
            VALUES(N'END_PREVIEW',DATEDIFF_BIG(MILLISECOND,@StartedAt,SYSDATETIME()),N'Không ghi BangChamCongNgay');
            SELECT * FROM #DebugLog ORDER BY ThuTu;
        END;
        RETURN;
    END;

    IF OBJECT_ID(N'dbo.BangChamCongNgay', N'U') IS NULL
        THROW 52005, N'Chưa có bảng BangChamCongNgay.', 1;

    IF EXISTS (
        SELECT 1 FROM (VALUES
            ('KyChamCongId'),('NgayChamCong'),('MaNhanVien'),('MaBoPhan'),('BangCaId'),('MaCa'),
            ('ThoiGianBatDauCa'),('ThoiGianKetThucCa'),('GioVaoThucTe'),('GioRaThucTe'),
            ('SoPhutCongChuan'),('SoPhutNghiGiuaCa'),('SoPhutDiTre'),('SoPhutVeSom'),
            ('SoPhutLamViecThucTe'),('SoLuotQuet'),('QuaDem'),('TrangThaiChamCong'),('IsLocked'),
            ('GioBatDauCa'),('GioKetThucCa'),('SoPhutCongHopLe'),('SoPhutTangCa'),
            ('SoPhutTangCaDuyet'),('SoPhutQuaDem'),('MaLoaiNghiPhep'),('GhiChu'),
            ('CalculatedAt'),('CreatedAt'),('UpdatedAt')
        ) AS req(Col)
        WHERE NOT EXISTS (SELECT 1 FROM sys.columns
                          WHERE object_id = OBJECT_ID('dbo.BangChamCongNgay') AND name = req.Col)
    ) THROW 52006, N'BangChamCongNgay thiếu cột cần thiết; kiểm tra schema trước khi ghi.', 1;

    BEGIN TRY
        BEGIN TRAN;
        /* Serialize the same period/department write; target unique index is still mandatory. */
        DECLARE @LockResult INT;
        DECLARE @LockResource NVARCHAR(255) = CONCAT(N'HRMS_BCCN_', @KyChamCongId, N'_', N'WRITE');
        EXEC @LockResult = sys.sp_getapplock
             @Resource = @LockResource, @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 30000;
        IF @LockResult < 0 THROW 52007, N'Không lấy được khóa xử lý chấm công hàng loạt.', 1;

        UPDATE t
           SET t.MaBoPhan = s.MaBoPhan, t.BangCaId = s.BangCaId, t.MaCa = s.MaCa,
               t.ThoiGianBatDauCa = s.ThoiGianBatDauCa, t.ThoiGianKetThucCa = s.ThoiGianKetThucCa,
               t.GioVaoThucTe = s.GioVaoThucTe, t.GioRaThucTe = s.GioRaThucTe,
               t.SoPhutCongChuan = s.SoPhutCongChuan, t.SoPhutNghiGiuaCa = s.SoPhutNghiGiuaCa,
               t.SoPhutDiTre = s.SoPhutDiTre, t.SoPhutVeSom = s.SoPhutVeSom,
               t.SoPhutLamViecThucTe = s.SoPhutLamViecThucTe,
               t.SoLuotQuet = s.SoLuotQuet, t.QuaDem = s.QuaDem,
               t.TrangThaiChamCong = s.TrangThaiChamCong,
               t.GioBatDauCa = s.GioBatDauCa,
               t.GioKetThucCa = s.GioKetThucCa,
               t.SoPhutCongHopLe = s.SoPhutCongHopLe,
               t.SoPhutTangCa = s.SoPhutTangCa,
               t.SoPhutQuaDem = s.SoPhutQuaDem,
               t.MaLoaiNghiPhep = s.MaLoaiNghiPhep,
               t.CalculatedAt = @CalculatedAt,
               t.UpdatedAt = @CalculatedAt
               -- Giu nguyen SoPhutTangCaDuyet, GhiChu, CreatedAt, IsLocked.
        FROM dbo.BangChamCongNgay AS t WITH (UPDLOCK, HOLDLOCK)
        INNER JOIN #KetQua AS s ON s.KyChamCongId = t.KyChamCongId
           AND s.MaNhanVien = t.MaNhanVien AND s.NgayChamCong = t.NgayChamCong
        WHERE t.IsLocked = 0;

        DECLARE @Updated INT = @@ROWCOUNT;

        INSERT dbo.BangChamCongNgay
        (KyChamCongId,NgayChamCong,MaNhanVien,MaBoPhan,BangCaId,MaCa,
         ThoiGianBatDauCa,ThoiGianKetThucCa,GioVaoThucTe,GioRaThucTe,
         SoPhutCongChuan,SoPhutNghiGiuaCa,SoPhutDiTre,SoPhutVeSom,
         SoPhutLamViecThucTe,SoLuotQuet,QuaDem,TrangThaiChamCong,IsLocked,
         GioBatDauCa,GioKetThucCa,SoPhutCongHopLe,SoPhutTangCa,
         SoPhutTangCaDuyet,SoPhutQuaDem,MaLoaiNghiPhep,GhiChu,
         CalculatedAt,CreatedAt,UpdatedAt)
        SELECT s.KyChamCongId,s.NgayChamCong,s.MaNhanVien,s.MaBoPhan,s.BangCaId,s.MaCa,
               s.ThoiGianBatDauCa,s.ThoiGianKetThucCa,s.GioVaoThucTe,s.GioRaThucTe,
               s.SoPhutCongChuan,s.SoPhutNghiGiuaCa,s.SoPhutDiTre,s.SoPhutVeSom,
               s.SoPhutLamViecThucTe,s.SoLuotQuet,s.QuaDem,s.TrangThaiChamCong,0,
               s.GioBatDauCa,s.GioKetThucCa,s.SoPhutCongHopLe,s.SoPhutTangCa,
               0,s.SoPhutQuaDem,s.MaLoaiNghiPhep,NULL,
               @CalculatedAt,@CalculatedAt,@CalculatedAt
        FROM #KetQua AS s
        WHERE NOT EXISTS
        (
            SELECT 1 FROM dbo.BangChamCongNgay AS t WITH (UPDLOCK, HOLDLOCK)
            WHERE t.KyChamCongId = s.KyChamCongId
              AND t.MaNhanVien = s.MaNhanVien AND t.NgayChamCong = s.NgayChamCong
        );
        DECLARE @Inserted INT = @@ROWCOUNT;
        COMMIT;

        SELECT COUNT_BIG(*) AS TongDongTinh,
               @Inserted AS SoDongThemMoi,
               @Updated AS SoDongCapNhat,
               SUM(CASE WHEN TrangThaiChamCong = 'THIEU_LOG' THEN 1 ELSE 0 END) AS SoDongThieuLog,
               SUM(CASE WHEN LaNgayLe = 1 THEN 1 ELSE 0 END) AS SoDongNgayLe,
               SUM(CASE WHEN CoNghiPhep = 1 THEN 1 ELSE 0 END) AS SoDongNghiPhep
        FROM #KetQua;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @LogMessage = CONCAT(N'[BCCN] ERROR ', ERROR_NUMBER(), N' line ',
             ERROR_LINE(), N': ', LEFT(ERROR_MESSAGE(),1500));
        RAISERROR(N'%s',10,1,@LogMessage) WITH NOWAIT;
        -- THROW giữ nguyên mã lỗi SQL Server và stack; log NOWAIT hiển thị tại Messages.
        THROW;
    END CATCH;
END;


GO
