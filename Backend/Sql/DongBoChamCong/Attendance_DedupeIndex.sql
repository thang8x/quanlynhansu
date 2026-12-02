SELECT COUNT(*) FROM sys.indexes i JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id
JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
WHERE i.object_id=OBJECT_ID('dbo.ChamCongDedupeKey') AND i.is_unique=1 AND i.is_disabled=0 AND i.has_filter=0
AND ic.key_ordinal=1 AND c.name='DeduplicationKey'
AND NOT EXISTS(SELECT 1 FROM sys.index_columns more WHERE more.object_id=i.object_id AND more.index_id=i.index_id AND more.key_ordinal>1);
