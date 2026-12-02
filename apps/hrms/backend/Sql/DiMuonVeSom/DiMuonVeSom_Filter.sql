WHERE [NgayChamCong] >= @TuNgay AND [NgayChamCong] < @DenNgay
  AND (@Ten IS NULL OR [HoVaTen] COLLATE Vietnamese_100_CI_AI LIKE @Ten ESCAPE N'~')
  AND (@MaBoPhan IS NULL OR [MaBoPhan] = @MaBoPhan)
