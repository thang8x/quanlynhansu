SET NOCOUNT ON;
UPDATE dbo.BHXHCauHinhTyLe
SET TuNgay=@TuNgay,DenNgay=@DenNgay,TyLeDNBHXH=@TyLeDNBHXH,TyLeDNBHYT=@TyLeDNBHYT,TyLeDNBHTN=@TyLeDNBHTN,TyLeNLDBHXH=@TyLeNLDBHXH,TyLeNLDBHYT=@TyLeNLDBHYT,TyLeNLDBHTN=@TyLeNLDBHTN,GhiChu=@GhiChu,ApDung=@ApDung,UpdatedBy=@User,UpdatedAt=@Now
OUTPUT inserted.MaCauHinh,inserted.TuNgay,inserted.DenNgay,inserted.TyLeDNBHXH,inserted.TyLeDNBHYT,inserted.TyLeDNBHTN,inserted.TyLeNLDBHXH,inserted.TyLeNLDBHYT,inserted.TyLeNLDBHTN,inserted.GhiChu,inserted.ApDung,inserted.CreatedBy,inserted.CreatedAt,inserted.UpdatedBy,inserted.UpdatedAt
WHERE MaCauHinh=@Id;
