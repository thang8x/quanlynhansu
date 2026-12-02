-- Prefix tương đương LEFT(MaKey, 2), đồng thời có thể dùng index MaKey.
SELECT MaKey, TenGiaTri, LEFT(MaKey, 2) AS PhanLoai
FROM MasterCode
WHERE MaKey LIKE @PhanLoai + '%'
  AND (@Keyword IS NULL OR MaKey LIKE N'%' + @Keyword + N'%'
       OR TenGiaTri LIKE N'%' + @Keyword + N'%')
ORDER BY MaKey;
