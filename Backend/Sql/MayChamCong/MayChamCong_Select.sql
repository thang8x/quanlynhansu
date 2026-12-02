SELECT MaThietBi,TenThietBi,DiaDiem,LoaiThietBi,IsActive,LanDongBoCuoi,CreatedAt FROM dbo.ThietBiChamCong
WHERE (@IsActive IS NULL OR IsActive=@IsActive)
AND (@Keyword IS NULL OR CHARINDEX(@Keyword,TenThietBi)>0 OR CHARINDEX(@Keyword,DiaDiem)>0 OR CHARINDEX(@Keyword,LoaiThietBi)>0)
ORDER BY IsActive DESC,TenThietBi,MaThietBi;
