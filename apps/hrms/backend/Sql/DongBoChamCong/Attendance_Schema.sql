SELECT t.name AS TableName,c.name AS ColumnName,ty.name AS TypeName,c.max_length AS MaxLength,c.scale AS Scale
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.columns c ON c.object_id=t.object_id
JOIN sys.types ty ON ty.user_type_id=c.user_type_id WHERE s.name='dbo' AND t.name IN
('DuLieuChamCongGoc','ThietBiChamCong','NhanVienMaChamCong','DotDongBoChamCong','LoiDongBoChamCong','ChamCongImportStaging','ChamCongDedupeKey','ChamCongRecalculationOutbox');
