-- Validate every supplied master code, including the optional bank code.
SELECT COUNT(*)
FROM (VALUES (@DanToc), (@TonGiao), (@NoiSinh), (@TrinhDoHocVan), (@TrinhDoChuyenMon), (@NoiCap), (@NganHang)) Codes(MaKey)
WHERE Codes.MaKey IS NOT NULL
AND NOT EXISTS (SELECT 1 FROM MasterCode MC WHERE MC.MaKey = Codes.MaKey);
