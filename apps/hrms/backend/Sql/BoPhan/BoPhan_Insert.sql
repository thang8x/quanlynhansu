INSERT INTO dbo.BoPhan (MaBoPhan, TenBoPhan, TruongBoPhan)
VALUES (@MaBoPhan, @TenBoPhan, @TruongBoPhan);
SELECT @@ROWCOUNT;
