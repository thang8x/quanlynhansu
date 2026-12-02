-- Only canonical numbers for the requested type and signing year participate.
-- This read supplies a suggested number; it does not reserve it.
SELECT ISNULL(MAX(TRY_CONVERT(int,
    SUBSTRING(SoHopDongLaoDong, LEN(@Prefix + N'#'), 3))), 0)
FROM dbo.HopDongLaoDong
WHERE MaLoaiHopDong = @MaLoaiHopDong
  AND SoHopDongLaoDong COLLATE Latin1_General_100_BIN2
      LIKE @Prefix + N'[0-9][0-9][0-9]' + @YearSuffix
  AND LEN(SoHopDongLaoDong + N'#') - 1 = LEN(@Prefix + N'#') - 1 + 3 + LEN(@YearSuffix);
