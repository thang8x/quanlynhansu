SELECT RTRIM(MaBoPhan) AS MaBoPhan, TenBoPhan, RTRIM(TruongBoPhan) AS TruongBoPhan
FROM dbo.BoPhan
WHERE @Keyword IS NULL
   OR MaBoPhan LIKE N'%' + @Keyword + N'%'
   OR TenBoPhan LIKE N'%' + @Keyword + N'%'
ORDER BY MaBoPhan;
