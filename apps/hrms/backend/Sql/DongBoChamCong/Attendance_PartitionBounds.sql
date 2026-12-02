SELECT CONVERT(datetime2(0),r.value) AS BoundaryValue,f.boundary_value_on_right AS RangeRight
FROM sys.indexes i JOIN sys.partition_schemes s ON s.data_space_id=i.data_space_id
JOIN sys.partition_functions f ON f.function_id=s.function_id
LEFT JOIN sys.partition_range_values r ON r.function_id=f.function_id
WHERE i.object_id=OBJECT_ID('dbo.DuLieuChamCongGoc') AND i.index_id IN (0,1);
