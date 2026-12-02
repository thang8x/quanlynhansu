SELECT
    MaCa,
    TenCa,
    KyHieuCa,
    LoaiHinhLamViec,
    LoaiCa,
    GioBatDau,
    GioKetThuc,
    QuaNgay,
    SoGioLam,
    SoPhutNghi,
    TinhCaDem,
    ChoPhepOT,
    TinhNgayLe,
    MaBoPhan,
    IsActive
FROM dbo.CaLamViec
WHERE (@MaCa IS NULL OR MaCa = @MaCa)
  AND (@MaBoPhan IS NULL
       OR (@MaBoPhan = '-1' AND MaBoPhan = '-1')
       OR (@MaBoPhan <> '-1' AND (MaBoPhan = @MaBoPhan OR MaBoPhan IS NULL OR MaBoPhan = '-1')))
  AND (@LoaiHinhLamViec IS NULL OR LoaiHinhLamViec = @LoaiHinhLamViec)
  AND (@IsActive IS NULL OR IsActive = @IsActive)
ORDER BY MaCa
OPTION (RECOMPILE);
