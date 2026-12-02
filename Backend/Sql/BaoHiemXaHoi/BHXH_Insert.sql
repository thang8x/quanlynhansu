SET NOCOUNT ON;
INSERT dbo.BHXHCauHinhTyLe(TuNgay,DenNgay,TyLeDNBHXH,TyLeDNBHYT,TyLeDNBHTN,TyLeNLDBHXH,TyLeNLDBHYT,TyLeNLDBHTN,GhiChu,ApDung,CreatedBy,CreatedAt)
OUTPUT inserted.MaCauHinh,inserted.TuNgay,inserted.DenNgay,inserted.TyLeDNBHXH,inserted.TyLeDNBHYT,inserted.TyLeDNBHTN,inserted.TyLeNLDBHXH,inserted.TyLeNLDBHYT,inserted.TyLeNLDBHTN,inserted.GhiChu,inserted.ApDung,inserted.CreatedBy,inserted.CreatedAt,inserted.UpdatedBy,inserted.UpdatedAt
VALUES(@TuNgay,@DenNgay,@TyLeDNBHXH,@TyLeDNBHYT,@TyLeDNBHTN,@TyLeNLDBHXH,@TyLeNLDBHYT,@TyLeNLDBHTN,@GhiChu,@ApDung,@User,@Now);
