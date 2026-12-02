SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO
CREATE OR ALTER PROCEDURE dbo.sp_KiemTraCong_TheoKy
    @KyChamCongId bigint,
    @CreatedBy nvarchar(20),
    @MaTinhTrangNghiPhepDuyet char(1) = 'A',
    @TrangThaiKyBiChan varchar(20) = NULL,
    @ChoPhepDuLieuCu bit = 0, -- Giữ tham số để tương thích với nơi gọi procedure cũ. Lịch sử chỉ được đọc.
    @Result int OUTPUT,
    @Msg nvarchar(500) OUTPUT,
    @Mode varchar(10) = 'CHECK'
AS
BEGIN
    SET NOCOUNT ON;
    -- CHECK ghi kết quả, PREVIEW chỉ đọc, CLOSE dùng giao dịch do nơi gọi quản lý.
    DECLARE @OwnTransaction bit = IIF(@@TRANCOUNT = 0, 1, 0);
    DECLARE @Start date, @End date, @Status char(1), @Closed datetime, @Locked datetime;
    DECLARE @SummaryId bigint, @Now datetime = GETDATE(), @Missing int = 0, @Blocking int = 0;
    DECLARE @Ready bit = 0, @Reason varchar(40), @BlockedCodes nvarchar(4000);

    SET @Result = 0;
    SET @Msg = N'Chưa thực hiện kiểm tra công.';

    BEGIN TRY
        IF @Mode IS NULL OR @Mode NOT IN ('CHECK', 'PREVIEW', 'CLOSE')
           OR (@Mode = 'CLOSE' AND @OwnTransaction = 1)
           OR @KyChamCongId IS NULL OR @KyChamCongId <= 0
           OR NULLIF(TRIM(@CreatedBy), '') IS NULL OR @MaTinhTrangNghiPhepDuyet IS NULL
            THROW 51110, N'Tham số kiểm tra công không hợp lệ.', 1;

        IF @OwnTransaction = 1 BEGIN TRANSACTION;

        -- Khóa dòng kỳ trước khi đọc dữ liệu. Giữ khóa trên phạm vi đã kiểm tra đến khi giao dịch kết thúc.
        SELECT @Start = TuNgay, @End = DenNgay, @Status = TrangThai, @Closed = NgayChot, @Locked = NgayKhoa
        FROM dbo.KyChamCong WITH (UPDLOCK, HOLDLOCK) WHERE Id = @KyChamCongId;
        IF @Start IS NULL OR @End IS NULL OR @End < @Start
            THROW 51111, N'Không tìm thấy kỳ công hoặc khoảng ngày kỳ không hợp lệ.', 1;

        SELECT @SummaryId = Id FROM dbo.KiemTraCongSummary WITH (HOLDLOCK)
        WHERE KyChamCongId = @KyChamCongId;

        IF ISNULL(@Status, '') <> 'O' OR @Closed IS NOT NULL OR @Locked IS NOT NULL
            OR (@TrangThaiKyBiChan IS NOT NULL AND CHARINDEX(@Status, @TrangThaiKyBiChan) > 0)
            SET @Reason = 'KY_KHONG_MO';
        ELSE IF @Mode IN ('PREVIEW', 'CLOSE') AND @SummaryId IS NULL
            SET @Reason = 'CAN_KIEM_TRA_LAI';

        IF @Reason IS NULL
        BEGIN
            -- View cung cấp dữ liệu công. Bảng gốc bổ sung ngày công thực tế để đối chiếu đúng ngày phân ca.
            SELECT v.Id, n.NgayChamCong, v.MaNhanVien, v.MaBoPhan, v.MaCa, v.LoaiHinhLamViec,
                   n.BangPhanCaId, p.Id AS PhanCongId, v.ToanCa, v.MaLoaiNghiPhep,
                   v.NgayGioVaoThucTe AS GioVao, v.NgayGioRaThucTe AS GioRa,
                   ISNULL(v.SoPhutVaoTre, 0) AS PhutTre, ISNULL(v.SoPhutVeSom, 0) AS PhutSom,
                   schedule.StartAt, schedule.EndAt,
                   CONVERT(bit, CASE
                       WHEN v.MaCa = 'DO000' OR p.MaCa = 'DO000' OR v.MaLoaiNghiPhep = 'DO'
                         OR v.NgayLe = 1 OR v.MaLoaiNghiPhep IN ('PH', 'PH000')
                         OR (v.LoaiHinhLamViec = '1'
                             AND (DATEDIFF(day, '19000101', n.NgayChamCong) % 7 + 7) % 7 IN (5, 6))
                         OR EXISTS (SELECT 1 FROM dbo.NgayLe h WITH (HOLDLOCK)
                                    WHERE h.TrangThai = 1 AND n.NgayChamCong BETWEEN h.TuNgay AND h.DenNgay)
                       THEN 1 ELSE 0 END) AS NgayNghi,
                   CONVERT(bit, IIF(v.NgayGioVaoThucTe IS NOT NULL OR v.NgayGioRaThucTe IS NOT NULL, 1, 0)) AS CoLog
            INTO #Nguon
            FROM dbo.VwBangChamCongNgay v WITH (HOLDLOCK)
            JOIN dbo.BangTongHopCongNgay n WITH (HOLDLOCK) ON n.Id = v.Id
            LEFT JOIN dbo.PhanCongCa p WITH (HOLDLOCK)
              ON p.Id = n.BangPhanCaId AND p.NgayLamViec = n.NgayChamCong
             AND p.MaNhanVien = n.MaNhanVien AND ISNULL(p.TrangThai, '') <> '5'
            CROSS APPLY (VALUES (
                DATEDIFF(day, CONVERT(date, '19000101'), n.NgayChamCong)
            )) workday(DayOffset)
            CROSS APPLY (VALUES (
                CASE WHEN p.ThoiGianBatDau < p.ThoiGianKetThuc THEN CONVERT(datetime2(3), p.ThoiGianBatDau)
                     ELSE DATEADD(day, workday.DayOffset, CONVERT(datetime2(3), v.GioBatDau)) END,
                CASE WHEN p.ThoiGianBatDau < p.ThoiGianKetThuc THEN CONVERT(datetime2(3), p.ThoiGianKetThuc)
                     ELSE DATEADD(day, workday.DayOffset + CASE WHEN v.TinhCaDem = 1 OR v.GioKetThuc < v.GioBatDau
                                                              THEN 1 ELSE 0 END, CONVERT(datetime2(3), v.GioKetThuc)) END
            )) schedule(StartAt, EndAt)
            WHERE v.KyChamCongId = @KyChamCongId;

            IF EXISTS (SELECT 1 FROM #Nguon GROUP BY Id HAVING COUNT_BIG(*) > 1)
                THROW 51112, N'Nguồn chấm công có ID trùng.', 1;
            IF EXISTS (SELECT 1 FROM #Nguon WHERE NULLIF(TRIM(MaNhanVien), '') IS NULL
                        OR NgayChamCong IS NULL OR NgayChamCong NOT BETWEEN @Start AND @End)
                THROW 51113, N'Nguồn chấm công thiếu nhân viên hoặc ngày công hợp lệ.', 1;
            CREATE UNIQUE CLUSTERED INDEX IX_Nguon ON #Nguon(Id);

            SELECT @Missing = COUNT(*)
            FROM dbo.PhanCongCa p WITH (HOLDLOCK)
            WHERE p.NgayLamViec BETWEEN @Start AND @End AND ISNULL(p.TrangThai, '') <> '5'
              AND NOT EXISTS (SELECT 1 FROM #Nguon s WHERE s.PhanCongId = p.Id AND s.NgayChamCong = p.NgayLamViec);

            -- Tách ca tại các mốc bắt đầu và kết thúc của đơn nghỉ đã duyệt.
            -- Phần ca còn phải làm xác định giờ IN và OUT cần kiểm tra.
            SELECT s.Id, CONVERT(datetime2(3), l.TuNgay) AS TuNgay, CONVERT(datetime2(3), l.DenNgay) AS DenNgay
            INTO #Phep
            FROM #Nguon s
            JOIN dbo.NhanVienNghiPhep l WITH (HOLDLOCK) ON l.MaNhanVien = s.MaNhanVien
             AND l.TinhTrang = @MaTinhTrangNghiPhepDuyet AND l.NgayDuyet IS NOT NULL AND l.TuNgay < l.DenNgay
             AND (
                (l.TuNgay < s.EndAt AND l.DenNgay > s.StartAt)
                OR (s.GioVao >= l.TuNgay AND s.GioVao < l.DenNgay)
                OR (s.GioRa >= l.TuNgay AND s.GioRa < l.DenNgay)
                OR (s.ToanCa = 1 AND l.TuNgay < DATEADD(day, 1, CONVERT(datetime2, s.NgayChamCong))
                                   AND l.DenNgay > CONVERT(datetime2, s.NgayChamCong))
             );
            CREATE INDEX IX_Phep ON #Phep(Id, TuNgay, DenNgay);

            ;WITH Boundaries AS (
                SELECT Id, StartAt AS At FROM #Nguon WHERE StartAt < EndAt
                UNION SELECT Id, EndAt FROM #Nguon WHERE StartAt < EndAt
                UNION SELECT s.Id, p.TuNgay FROM #Nguon s JOIN #Phep p ON p.Id = s.Id
                      WHERE p.TuNgay > s.StartAt AND p.TuNgay < s.EndAt
                UNION SELECT s.Id, p.DenNgay FROM #Nguon s JOIN #Phep p ON p.Id = s.Id
                      WHERE p.DenNgay > s.StartAt AND p.DenNgay < s.EndAt
            ), Segments AS (
                SELECT Id, At AS StartAt, LEAD(At) OVER (PARTITION BY Id ORDER BY At) AS EndAt
                FROM Boundaries
            )
            SELECT segment.Id, MIN(segment.StartAt) AS StartAt, MAX(segment.EndAt) AS EndAt
            INTO #LamViec
            FROM Segments segment
            WHERE segment.EndAt IS NOT NULL
              AND NOT EXISTS (SELECT 1 FROM #Phep p WHERE p.Id = segment.Id
                              AND p.TuNgay <= segment.StartAt AND p.DenNgay >= segment.EndAt)
            GROUP BY segment.Id;

            SELECT s.*, flags.LogTrungPhep, flags.TangCaDuyet, flags.NghiHetCa,
                   CONVERT(bit, IIF(s.PhanCongId IS NOT NULL AND s.NgayNghi = 0 AND flags.NghiHetCa = 0, 1, 0)) AS CanLam,
                   CASE WHEN r.StartAt > s.StartAt AND s.GioVao IS NOT NULL
                        THEN CASE WHEN s.GioVao > r.StartAt THEN DATEDIFF(minute, r.StartAt, s.GioVao) ELSE 0 END
                        ELSE s.PhutTre END AS Tre,
                   CASE WHEN r.EndAt < s.EndAt AND s.GioRa IS NOT NULL
                        THEN CASE WHEN s.GioRa < r.EndAt THEN DATEDIFF(minute, s.GioRa, r.EndAt) ELSE 0 END
                        ELSE s.PhutSom END AS Som
            INTO #DanhGia
            FROM #Nguon s
            LEFT JOIN #LamViec r ON r.Id = s.Id
            CROSS APPLY (SELECT
                CONVERT(bit, CASE WHEN EXISTS (
                    SELECT 1 FROM #Phep p WHERE p.Id = s.Id AND
                    (s.GioVao >= p.TuNgay AND s.GioVao < p.DenNgay OR s.GioRa >= p.TuNgay AND s.GioRa < p.DenNgay)
                ) THEN 1 ELSE 0 END) AS LogTrungPhep,
                CONVERT(bit, CASE WHEN s.CoLog = 1 AND s.PhanCongId IS NULL AND EXISTS (
                    SELECT 1 FROM dbo.NhanVienTangCa ot WITH (HOLDLOCK)
                    WHERE ot.MaNhanVien = s.MaNhanVien AND ot.NgayDuyet IS NOT NULL AND ot.SoPhutDuyet > 0
                      AND ot.TuNgay < ot.DenNgay
                      AND (s.GioVao IS NULL OR s.GioVao BETWEEN ot.TuNgay AND ot.DenNgay)
                      AND (s.GioRa IS NULL OR s.GioRa BETWEEN ot.TuNgay AND ot.DenNgay)
                ) THEN 1 ELSE 0 END) AS TangCaDuyet,
                CONVERT(bit, CASE WHEN (s.StartAt < s.EndAt AND r.Id IS NULL)
                    OR (s.ToanCa = 1 AND (s.StartAt IS NULL OR s.EndAt IS NULL OR s.StartAt >= s.EndAt)
                        AND EXISTS (SELECT 1 FROM #Phep p WHERE p.Id = s.Id
                            AND p.TuNgay <= CONVERT(datetime2, s.NgayChamCong)
                            AND p.DenNgay >= DATEADD(day, 1, CONVERT(datetime2, s.NgayChamCong))))
                    THEN 1 ELSE 0 END) AS NghiHetCa
            ) flags;

            -- Một dòng có thể khớp nhiều mã. Đánh giá tất cả trước khi chọn mã chính.
            SELECT d.Id, x.Ma, x.UuTien
            INTO #Ma
            FROM #DanhGia d
            CROSS APPLY (VALUES
                ('E1', 1, IIF(d.CanLam = 1 AND d.CoLog = 0, 1, 0)),
                ('E5', 2, IIF(d.CanLam = 1 AND d.GioVao IS NULL AND d.GioRa IS NOT NULL, 1, 0)),
                ('E6', 3, IIF(d.CanLam = 1 AND d.GioRa IS NULL AND d.GioVao IS NOT NULL, 1, 0)),
                ('E4', 4, IIF(d.CanLam = 1 AND d.GioVao IS NOT NULL AND d.GioRa IS NOT NULL AND d.Tre > 0 AND d.Som > 0, 1, 0)),
                ('E2', 5, IIF(d.CanLam = 1 AND d.GioVao IS NOT NULL AND d.GioRa IS NOT NULL AND d.Tre > 0 AND d.Som <= 0, 1, 0)),
                ('E3', 6, IIF(d.CanLam = 1 AND d.GioVao IS NOT NULL AND d.GioRa IS NOT NULL AND d.Som > 0 AND d.Tre <= 0, 1, 0)),
                ('W3', 7, IIF(d.LogTrungPhep = 1, 1, 0)),
                ('W2', 8, IIF(d.CoLog = 1 AND d.NgayNghi = 1, 1, 0)),
                ('W4', 9, IIF(d.GioRa > DATEADD(minute, 60, d.EndAt), 1, 0)),
                ('W1', 10, IIF(d.CoLog = 1 AND d.PhanCongId IS NULL AND d.TangCaDuyet = 0, 1, 0)),
                ('N2', 11, IIF(d.PhanCongId IS NOT NULL AND d.NghiHetCa = 1, 1, 0)),
                ('N3', 12, IIF(d.TangCaDuyet = 1, 1, 0))
            ) x(Ma, UuTien, Khop)
            WHERE x.Khop = 1;

            INSERT #Ma (Id, Ma, UuTien)
            SELECT d.Id, 'N1', 13 FROM #DanhGia d
            WHERE d.GioVao IS NOT NULL AND d.GioRa IS NOT NULL
              AND NOT EXISTS (SELECT 1 FROM #Ma m WHERE m.Id = d.Id);

            SELECT m.*, q.NoiDungQuyTac, q.ChanChotCong, q.BoSungCong, q.BoSungTangCa
            INTO #QuyTac
            FROM #Ma m
            LEFT JOIN dbo.QuyTacKiemTraChotCong q WITH (HOLDLOCK) ON q.MaQuyTac = m.Ma;
            IF EXISTS (SELECT 1 FROM #QuyTac WHERE ChanChotCong IS NULL)
                THROW 51114, N'Mã kiểm tra công thiếu cấu hình chặn chốt.', 1;

            -- Tính cờ chặn và bổ sung từ mọi mã khớp. Mã chính ưu tiên quy tắc chặn trước.
            ;WITH Outcomes AS (
                SELECT Id, MAX(CONVERT(int, ChanChotCong)) AS Chan,
                       MAX(CONVERT(int, ISNULL(BoSungCong, 0))) AS BoSungCong,
                       MAX(CONVERT(int, ISNULL(BoSungTangCa, 0))) AS BoSungTangCa,
                       MAX(IIF(Ma = 'W3', 1, 0)) AS CanLogPhep,
                       MAX(IIF(LEFT(Ma, 1) IN ('E', 'W'), 1, 0)) AS KhongDat,
                       MAX(IIF(Ma = 'W1', 1, 0)) AS BoSungCa
                FROM #QuyTac GROUP BY Id
            )
            SELECT d.Id, d.NgayChamCong, d.MaNhanVien, d.MaBoPhan, d.MaCa, d.LoaiHinhLamViec,
                   d.Tre, d.Som, CASE WHEN LEFT(primaryRule.Ma, 1) = 'E' THEN primaryRule.Ma END AS MaLoi,
                   CASE WHEN LEFT(primaryRule.Ma, 1) = 'W' THEN primaryRule.Ma END AS MaCanhBao,
                   primaryRule.NoiDungQuyTac,
                   CONVERT(bit, ISNULL(o.Chan, 0)) AS Chan,
                   CONVERT(bit, ISNULL(o.BoSungCong, 0)) AS BoSungCong,
                   CONVERT(bit, ISNULL(o.BoSungTangCa, 0)) AS BoSungTangCa,
                   CONVERT(bit, ISNULL(o.BoSungCa, 0)) AS BoSungCa,
                   ISNULL(o.CanLogPhep, 0) AS CanLogPhep,
                   CONVERT(bit, IIF(o.KhongDat = 1, 0, 1)) AS CongDat
            INTO #KetQua
            FROM #DanhGia d
            LEFT JOIN Outcomes o ON o.Id = d.Id
            OUTER APPLY (
                SELECT TOP (1) Ma, NoiDungQuyTac FROM #QuyTac q
                WHERE q.Id = d.Id ORDER BY ChanChotCong DESC, UuTien
            ) primaryRule;

            SELECT @Blocking = COUNT(*) FROM #KetQua WHERE Chan = 1;
            SELECT @BlockedCodes = STRING_AGG(CONVERT(nvarchar(max), Ma), ',') WITHIN GROUP (ORDER BY Ma)
            FROM (SELECT DISTINCT Ma FROM #QuyTac WHERE ChanChotCong = 1) blocked;
            SET @Reason = CASE
                WHEN @Blocking > 0 THEN 'CO_QUY_TAC_CHAN'
                WHEN @Missing > 0 THEN 'THIEU_CONG_PHAN_CA'
                WHEN NOT EXISTS (SELECT 1 FROM #KetQua) THEN 'KHONG_CO_DU_LIEU'
            END;
            SET @Ready = IIF(@Reason IS NULL, 1, 0);

            IF @Mode = 'CHECK' OR (@Mode = 'CLOSE' AND @Ready = 1)
            BEGIN
                IF @SummaryId IS NULL
                BEGIN
                    SET @SummaryId = NEXT VALUE FOR dbo.KiemTraCongSummarySequence;
                    INSERT dbo.KiemTraCongSummary (Id, KyChamCongId, TongSoNhanVien, SoCongDat, SoCongKhongDat,
                        SanSangChotCong, KiemTraLanThu, NgayKiemTraMotNhat, CreatedAt, CreatedBy)
                    VALUES (@SummaryId, @KyChamCongId, 0, 0, 0, 0, 0, @Now, @Now, @CreatedBy);
                END;

                IF EXISTS (
                    SELECT 1 FROM dbo.KiemTraCongChiTiet d WITH (HOLDLOCK)
                    WHERE d.KiemTraKyCongId = @SummaryId
                      AND (d.BoSungNghiPhepRefId IS NOT NULL OR d.TangCaRefId IS NOT NULL)
                      AND NOT EXISTS (SELECT 1 FROM #KetQua k WHERE k.Id = d.BangChamCongNgayId)
                )
                    THROW 51115, N'Dòng kiểm tra đã mất nguồn nhưng còn tham chiếu điều chỉnh.', 1;

                -- Giữ ID và tham chiếu điều chỉnh của dòng còn nguồn. Chỉ xóa dòng mất nguồn khi đã kiểm tra tham chiếu.
                DELETE d FROM dbo.KiemTraCongChiTiet d
                WHERE d.KiemTraKyCongId = @SummaryId
                  AND NOT EXISTS (SELECT 1 FROM #KetQua k WHERE k.Id = d.BangChamCongNgayId);

                UPDATE d
                SET NgayChamCong = k.NgayChamCong, MaNhanVien = k.MaNhanVien, MaBoPhan = k.MaBoPhan, MaCa = k.MaCa,
                    CongDat = k.CongDat, MaLoi = k.MaLoi, MaCanhBao = k.MaCanhBao, BoSungCong = k.BoSungCong,
                    BoSungTangCa = k.BoSungTangCa, BoSungCa = k.BoSungCa, SoPhutTre = k.Tre, SoPhutVeSom = k.Som,
                    NgayKiemTra = @Now, LoaiHinhLamViec = k.LoaiHinhLamViec, ChanChotCong = k.Chan,
                    NoiDungQuyTac = k.NoiDungQuyTac
                FROM dbo.KiemTraCongChiTiet d
                JOIN #KetQua k ON k.Id = d.BangChamCongNgayId
                WHERE d.KiemTraKyCongId = @SummaryId;

                INSERT dbo.KiemTraCongChiTiet (KiemTraKyCongId, BangChamCongNgayId, NgayChamCong, MaNhanVien,
                    MaBoPhan, MaCa, CongDat, MaLoi, MaCanhBao, BoSungCong, BoSungTangCa, BoSungCa,
                    SoPhutTre, SoPhutVeSom, CoBiTruLuong, NgayKiemTra, LoaiHinhLamViec, ChanChotCong, NoiDungQuyTac)
                SELECT @SummaryId, k.Id, k.NgayChamCong, k.MaNhanVien, k.MaBoPhan, k.MaCa, k.CongDat,
                    k.MaLoi, k.MaCanhBao, k.BoSungCong, k.BoSungTangCa, k.BoSungCa, k.Tre, k.Som, 0, @Now,
                    k.LoaiHinhLamViec, k.Chan, k.NoiDungQuyTac
                FROM #KetQua k
                WHERE NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet d WITH (HOLDLOCK)
                    WHERE d.KiemTraKyCongId = @SummaryId AND d.BangChamCongNgayId = k.Id);

                UPDATE summary
                SET TongSoNhanVien = totals.NhanVien, SoCongDat = totals.Dat, SoCongKhongDat = totals.KhongDat,
                    SoCongCanBoSung = totals.BoSungCong, SoCongCanBoSungTangCa = totals.BoSungTangCa,
                    SoCongCanLogPhep = totals.CanLogPhep, SanSangChotCong = @Ready,
                    KiemTraLanThu = KiemTraLanThu + 1, NgayKiemTraMotNhat = @Now, UpdatedAt = @Now, UpdatedBy = @CreatedBy
                FROM dbo.KiemTraCongSummary summary
                CROSS JOIN (
                    SELECT COUNT(DISTINCT MaNhanVien) AS NhanVien, COUNT(CASE WHEN CongDat = 1 THEN 1 END) AS Dat,
                           COUNT(CASE WHEN CongDat = 0 THEN 1 END) AS KhongDat,
                           COUNT(CASE WHEN BoSungCong = 1 THEN 1 END) AS BoSungCong,
                           COUNT(CASE WHEN BoSungTangCa = 1 THEN 1 END) AS BoSungTangCa,
                           COUNT(CASE WHEN CanLogPhep = 1 THEN 1 END) AS CanLogPhep FROM #KetQua
                ) totals
                WHERE summary.Id = @SummaryId;
            END;
        END;

        IF @OwnTransaction = 1 COMMIT TRANSACTION;

        -- CHECK trả 1 khi đã ghi được kết quả. CLOSE chỉ trả 1 nếu có thể chốt kỳ.
        SET @Result = CASE WHEN @Mode = 'CHECK' AND @Reason = 'KY_KHONG_MO' THEN 0
                           WHEN @Mode = 'CLOSE' AND @Ready = 0 THEN 0 ELSE 1 END;
        SET @Msg = CASE
            WHEN @Reason = 'KY_KHONG_MO' THEN N'Kỳ công chưa mở hoặc đã chốt/khóa.'
            WHEN @Reason = 'CAN_KIEM_TRA_LAI' THEN N'Cần chạy kiểm tra công theo dữ liệu mới.'
            WHEN @Reason = 'CO_QUY_TAC_CHAN' THEN CONCAT(N'Có quy tắc chặn chốt: ', @BlockedCodes)
            WHEN @Reason = 'THIEU_CONG_PHAN_CA' THEN CONCAT(N'Còn ', @Missing, N' phân ca thiếu dòng công.')
            WHEN @Reason = 'KHONG_CO_DU_LIEU' THEN N'Kỳ chưa có dữ liệu công.'
            ELSE N'Kỳ đủ điều kiện chốt công.'
        END;

        IF @Mode = 'PREVIEW'
            SELECT @KyChamCongId AS KyChamCongId, TRIM(@Status) AS TrangThaiKy, @Ready AS SanSangChotCong,
                   @Missing AS SoPhanCaThieuCong, @Blocking AS SoDongBiChan,
                   @Reason AS MaLyDo, @BlockedCodes AS DanhSachMaChan, @Msg AS LyDo;
    END TRY
    BEGIN CATCH
        IF @OwnTransaction = 1 AND XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        IF ERROR_NUMBER() NOT BETWEEN 51110 AND 51115 THROW;
        SET @Result = 0;
        SET @Msg = LEFT(ERROR_MESSAGE(), 500);
    END CATCH;
END;
