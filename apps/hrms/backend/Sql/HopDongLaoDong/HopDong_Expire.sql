UPDATE dbo.HopDongLaoDong
SET TrangThaiHopDong = 'EXP',
    UpdatedAt = SYSDATETIME()
WHERE TrangThaiHopDong = 'ACTIVE'
  AND NgayKetThuc IS NOT NULL
  AND NgayKetThuc < CAST(GETDATE() AS date);
SELECT @@ROWCOUNT;
