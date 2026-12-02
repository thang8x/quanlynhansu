UPDATE dbo.ThietBiChamCong SET IsActive=@IsActive
OUTPUT INSERTED.*
WHERE MaThietBi=@MaThietBi;
