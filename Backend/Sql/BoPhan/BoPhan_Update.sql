UPDATE dbo.BoPhan
SET TenBoPhan = @TenBoPhan,
    TruongBoPhan = @TruongBoPhan
WHERE MaBoPhan = @MaBoPhan;
SELECT @@ROWCOUNT;
