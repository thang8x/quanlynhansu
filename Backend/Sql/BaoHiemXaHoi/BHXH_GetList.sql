SET NOCOUNT ON;
SELECT COUNT_BIG(*) FROM dbo.BHXHCauHinhTyLe WHERE (@ApDung IS NULL OR ApDung=@ApDung)
  AND (@Ngay IS NULL OR (TuNgay<=@Ngay AND (DenNgay IS NULL OR DenNgay>=@Ngay)));
SELECT MaCauHinh,TuNgay,DenNgay,TyLeDNBHXH,TyLeDNBHYT,TyLeDNBHTN,TyLeNLDBHXH,TyLeNLDBHYT,TyLeNLDBHTN,GhiChu,ApDung,CreatedBy,CreatedAt,UpdatedBy,UpdatedAt
FROM dbo.BHXHCauHinhTyLe WHERE (@ApDung IS NULL OR ApDung=@ApDung)
  AND (@Ngay IS NULL OR (TuNgay<=@Ngay AND (DenNgay IS NULL OR DenNgay>=@Ngay)))
ORDER BY TuNgay DESC,MaCauHinh DESC OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
