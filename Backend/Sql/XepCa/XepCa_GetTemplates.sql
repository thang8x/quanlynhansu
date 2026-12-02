SELECT Id, MaMau, TenMau, MaBoPhan, ThuTrongTuan, MaCa, IsActive
FROM dbo.LichLamViecMau
WHERE (@MaMau IS NULL OR MaMau = @MaMau)
  AND (@MaBoPhan IS NULL OR MaBoPhan = @MaBoPhan OR MaBoPhan IS NULL)
  AND (@IsActive IS NULL OR IsActive = @IsActive)
ORDER BY MaMau, ThuTrongTuan, Id;
