SELECT RowNumber,RawData,ValidationStatus,IsUnmapped FROM dbo.ChamCongImportStaging
WHERE DotDongBoId=@Id AND (ValidationStatus IN (@Pending,@Error) OR IsUnmapped=1) ORDER BY RowNumber;
