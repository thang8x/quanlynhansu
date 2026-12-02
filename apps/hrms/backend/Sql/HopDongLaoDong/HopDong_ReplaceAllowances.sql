DELETE FROM dbo.HopDongLaoDongPhuCap
WHERE MaHopDong = @Id;
SELECT @@ROWCOUNT;
