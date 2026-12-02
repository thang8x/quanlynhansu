INSERT dbo.ThietBiChamCong (TenThietBi,DiaDiem,LoaiThietBi,IsActive,CreatedAt)
OUTPUT INSERTED.*
VALUES (@TenThietBi,@DiaDiem,@LoaiThietBi,@IsActive,@CreatedAt);
