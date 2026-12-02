UPDATE dbo.ChamCongImportStaging SET ValidationStatus=@Status,IsUnmapped=@Unmapped
WHERE DotDongBoId=@Id AND RowNumber=@Row;
