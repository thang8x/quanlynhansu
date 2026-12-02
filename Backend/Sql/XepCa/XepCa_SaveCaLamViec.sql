IF @Create = 1 AND EXISTS (SELECT 1 FROM dbo.CaLamViec WITH (UPDLOCK, HOLDLOCK) WHERE MaCa = @MaCa)
BEGIN SELECT 'Ma ca lam viec da ton tai'; RETURN; END;
IF @Create = 0 AND NOT EXISTS (SELECT 1 FROM dbo.CaLamViec WITH (UPDLOCK, HOLDLOCK) WHERE MaCa = @MaCa)
BEGIN SELECT 'Ca lam viec khong ton tai'; RETURN; END;
IF @MaBoPhan IS NOT NULL AND @MaBoPhan <> '-1'
   AND NOT EXISTS (SELECT 1 FROM dbo.BoPhan WITH (HOLDLOCK) WHERE MaBoPhan = @MaBoPhan)
BEGIN SELECT 'Bo phan khong ton tai'; RETURN; END;
IF @LoaiHinhLamViec NOT IN ('1', 'C') OR @LoaiCa NOT IN ('A', 'D', 'M', 'N', 'O', 'P')
BEGIN SELECT 'Du lieu xep ca khong hop le'; RETURN; END;

IF @Create = 1
BEGIN
    INSERT dbo.CaLamViec
        (MaCa, TenCa, KyHieuCa, LoaiHinhLamViec, LoaiCa, GioBatDau, GioKetThuc, QuaNgay,
         SoGioLam, SoPhutNghi, TinhCaDem, ChoPhepOT, TinhNgayLe, MaBoPhan, IsActive, CreatedAt, CreatedBy)
    VALUES
        (@MaCa, @TenCa, @KyHieuCa, @LoaiHinhLamViec, @LoaiCa, @GioBatDau, @GioKetThuc, @QuaNgay,
         @SoGioLam, @SoPhutNghi, @TinhCaDem, @ChoPhepOT, @TinhNgayLe, @MaBoPhan, @IsActive, SYSDATETIME(), @User);
END
ELSE
BEGIN
    UPDATE dbo.CaLamViec
    SET TenCa = @TenCa, KyHieuCa = @KyHieuCa, LoaiHinhLamViec = @LoaiHinhLamViec, LoaiCa = @LoaiCa,
        GioBatDau = @GioBatDau, GioKetThuc = @GioKetThuc, QuaNgay = @QuaNgay, SoGioLam = @SoGioLam,
        SoPhutNghi = @SoPhutNghi, TinhCaDem = @TinhCaDem, ChoPhepOT = @ChoPhepOT,
        TinhNgayLe = @TinhNgayLe, MaBoPhan = @MaBoPhan, IsActive = @IsActive,
        UpdatedAt = SYSDATETIME(), UpdatedBy = @User
    WHERE MaCa = @MaCa;
END;
SELECT CAST(NULL AS nvarchar(200));