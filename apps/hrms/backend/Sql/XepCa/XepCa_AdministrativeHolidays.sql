SELECT TuNgay,DenNgay FROM dbo.NgayLe WITH (HOLDLOCK) WHERE TuNgay<@End AND DenNgay>=@Start;
