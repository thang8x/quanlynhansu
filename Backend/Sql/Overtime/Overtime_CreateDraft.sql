SET NOCOUNT ON;
SET XACT_ABORT ON;

IF OBJECT_ID(N'dbo.NhanVienTangCaAudit', N'U') IS NULL
    THROW 52600, N'OVERTIME_SCHEMA_REQUIRED', 1;

-- Match the lock order used by attendance writers: period before attendance.
DECLARE @PeriodStatus char(1);
SELECT @PeriodStatus = TrangThai
FROM dbo.KyChamCong WITH (UPDLOCK, HOLDLOCK)
WHERE Id = @KyChamCongId AND @WorkDate BETWEEN TuNgay AND DenNgay;

DECLARE @Dept char(2), @Shift char(5), @ShiftStart datetime, @ShiftEnd datetime;
SELECT @Dept = MaBoPhan, @Shift = MaCa, @ShiftStart = ThoiGianBatDau, @ShiftEnd = ThoiGianKetThuc
FROM dbo.PhanCongCa WITH (HOLDLOCK)
WHERE NgayLamViec = @WorkDate AND Id = @PhanCongCaId AND MaNhanVien = @Employee
    AND TrangThai NOT IN ('5', 'D') AND MaCa <> 'DO000' AND NULLIF(RTRIM(MaLoaiNghiPhep), '') IS NULL;

IF @Type = '02' AND NOT EXISTS (
    SELECT 1 FROM dbo.BoPhan WITH (HOLDLOCK)
    WHERE MaBoPhan = @Dept AND TruongBoPhan = @ActorEmployee
)
    THROW 52603, N'OVERTIME_FORBIDDEN', 1;

DECLARE @Id bigint, @PreviousHash binary(32);
SELECT @Id = NhanVienTangCaId, @PreviousHash = RequestHash
FROM dbo.NhanVienTangCaAudit WITH (UPDLOCK, HOLDLOCK)
WHERE Actor = @Actor AND RequestKey = @RequestKey;

IF @Id IS NOT NULL AND @PreviousHash <> @RequestHash
    THROW 52604, N'OVERTIME_REQUEST_KEY_CONFLICT', 1;

IF @Id IS NULL
BEGIN
    IF @PeriodStatus IS NULL OR @PeriodStatus <> 'O'
        THROW 52605, N'PERIOD_LOCKED', 1;

    IF @Shift IS NULL OR @ShiftEnd <= @ShiftStart OR CONVERT(date, @ShiftStart) <> @WorkDate
        THROW 52606, N'SHIFT_MISMATCH', 1;

    IF CONVERT(date, @Start) <> @WorkDate AND CONVERT(date, @Start) <> CONVERT(date, @ShiftEnd)
        THROW 52610, N'INVALID_TIME_RANGE', 1;

    -- Lock the employee across periods so an overlap check and insert serialize.
    IF NOT EXISTS (
        SELECT 1 FROM dbo.NhanVien WITH (UPDLOCK, HOLDLOCK)
        WHERE MaNhanVien = @Employee AND TrangThaiNhanVien = @ActiveEmployeeStatus
          AND (NgayTuyenDung IS NULL OR NgayTuyenDung <= @WorkDate)
          AND (NgayNghiViec IS NULL OR (NgayNghiViec > @WorkDate AND NgayNghiViec > @Today))
    )
        THROW 52607, N'OVERTIME_EMPLOYEE_INACTIVE', 1;

    IF EXISTS (
        SELECT 1 FROM dbo.PhanCongCa WITH (HOLDLOCK)
        WHERE MaNhanVien = @Employee AND TrangThai NOT IN ('5', 'D')
          AND ThoiGianBatDau < @End AND ThoiGianKetThuc > @Start
    )
        THROW 52608, N'OVERTIME_SHIFT_OVERLAP', 1;

    IF EXISTS (
        SELECT 1 FROM dbo.NhanVienTangCa
        WHERE MaNhanVien = @Employee
          AND TuNgay < @End AND DenNgay > @Start
    )
        THROW 52609, N'OVERTIME_OVERLAP', 1;

    DECLARE @AttendanceId bigint, @AttendanceShift bigint, @AttendanceShiftCode char(5), @Locked bit;
    SELECT @AttendanceId = Id, @AttendanceShift = BangCaId, @AttendanceShiftCode = MaCa, @Locked = IsLocked
    FROM dbo.BangChamCongNgay WITH (UPDLOCK, HOLDLOCK)
    WHERE KyChamCongId = @KyChamCongId AND MaNhanVien = @Employee AND NgayChamCong = @WorkDate;

    IF @Locked = 1
        THROW 52605, N'PERIOD_LOCKED', 1;

    -- A daily row without a unique representative assignment cannot be used as this draft's source.
    IF @AttendanceShift IS NULL OR @AttendanceShift <> @PhanCongCaId
        OR @AttendanceShiftCode IS NULL OR @AttendanceShiftCode <> @Shift
        SET @AttendanceId = NULL;

    INSERT dbo.NhanVienTangCa (NgayDangKyTangCa, MaNhanVien, LoaiTangCa, CaLamViecChinh,
        PhanCongCaId, ChamCongNgayId, LyDoTangCa, TuNgay, DenNgay, QuaDem, NgayLe, TyLeLuong,
        DaDuyet, RequestedByHod, Version, CreatedAt, CreatedBy)
    VALUES (@Today, @Employee, @Type, @Shift, @PhanCongCaId, @AttendanceId, @Reason, @Start, @End,
        CASE WHEN CONVERT(date, @End) > CONVERT(date, @Start) THEN 1 ELSE 0 END, NULL, NULL,
        'DRAFT', CASE WHEN @Type = '02' THEN @ActorEmployee END, 0, @Now, @Actor);

    SET @Id = CONVERT(bigint, SCOPE_IDENTITY());

    INSERT dbo.NhanVienTangCaAudit (NhanVienTangCaId, KyChamCongId, NgayLamViec, MaBoPhan,
        HanhDong, TrangThaiSau, Version, Actor, RequestKey, RequestHash)
    VALUES (@Id, @KyChamCongId, @WorkDate, @Dept, 'CREATE_DRAFT', 'DRAFT', 0, @Actor, @RequestKey, @RequestHash);
END;

SELECT t.Id, @KyChamCongId AS KyChamCongId, t.NgayDangKyTangCa, RTRIM(t.MaNhanVien) AS MaNhanVien,
       t.LoaiTangCa, RTRIM(t.CaLamViecChinh) AS CaLamViecChinh, t.PhanCongCaId, t.ChamCongNgayId,
       t.LyDoTangCa, t.TuNgay, t.DenNgay, t.QuaDem, t.NgayLe, t.TyLeLuong, t.SoPhutThucTe,
       t.SoPhutDuyet, t.DaDuyet AS TrangThai, t.NgayDuyet, RTRIM(t.TruongBoPhan) AS TruongBoPhan,
       RTRIM(t.RequestedByHod) AS RequestedByHod, t.Version
FROM dbo.NhanVienTangCa AS t WHERE t.Id = @Id;
