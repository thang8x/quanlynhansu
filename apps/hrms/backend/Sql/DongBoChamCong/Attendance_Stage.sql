SELECT RowNumber,RawData,ValidationStatus,IsUnmapped FROM dbo.ChamCongImportStaging WHERE DotDongBoId=@Id ORDER BY RowNumber;
