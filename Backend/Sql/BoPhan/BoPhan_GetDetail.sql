SELECT RTRIM(MaBoPhan) AS MaBoPhan, TenBoPhan, RTRIM(TruongBoPhan) AS TruongBoPhan
FROM dbo.BoPhan
WHERE MaBoPhan = @MaBoPhan;
