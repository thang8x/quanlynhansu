UPDATE dbo.ThietBiChamCong
SET TenThietBi=@TenThietBi,DiaDiem=@DiaDiem,LoaiThietBi=@LoaiThietBi,IsActive=@IsActive
OUTPUT INSERTED.*
WHERE MaThietBi=@MaThietBi;
