-- Read and lock the year's ID range until the caller commits/rolls back.
-- C# increments and formats the next ID; legacy HD-prefixed IDs are excluded.
SELECT ISNULL(MAX(TRY_CONVERT(bigint, SUBSTRING(Id, 5, 11))), 0)
FROM dbo.HopDongLaoDong WITH (UPDLOCK, HOLDLOCK)
WHERE Id >= @Year + '00000000000'
  AND Id <= @Year + '99999999999'
  AND LEN(Id) = 15
  AND Id COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^0-9]%';
