-- Read only. Run before deciding which parts of AttendanceSync.Schema.proposed.sql are missing.
SELECT s.name AS SchemaName,t.name AS TableName,c.name AS ColumnName,ty.name AS TypeName,c.max_length,c.scale,c.is_nullable
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
JOIN sys.columns c ON c.object_id=t.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
WHERE s.name='dbo' AND t.name IN ('DuLieuChamCongGoc','ThietBiChamCong','NhanVienMaChamCong','DotDongBoChamCong','LoiDongBoChamCong','ChamCongImportStaging','ChamCongDedupeKey','ChamCongRecalculationOutbox')
ORDER BY t.name,c.column_id;
SELECT OBJECT_NAME(i.object_id) AS TableName,i.name,i.is_unique,i.is_disabled,i.filter_definition,c.name AS KeyColumn,ic.key_ordinal
FROM sys.indexes i JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id
JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
WHERE i.object_id IN (OBJECT_ID('dbo.DuLieuChamCongGoc'),OBJECT_ID('dbo.ChamCongDedupeKey')) ORDER BY i.object_id,i.index_id,ic.key_ordinal;
SELECT f.name AS PartitionFunction,f.boundary_value_on_right,r.boundary_id,r.value
FROM sys.indexes i JOIN sys.partition_schemes s ON s.data_space_id=i.data_space_id
JOIN sys.partition_functions f ON f.function_id=s.function_id LEFT JOIN sys.partition_range_values r ON r.function_id=f.function_id
WHERE i.object_id=OBJECT_ID('dbo.DuLieuChamCongGoc') AND i.index_id IN (0,1);
