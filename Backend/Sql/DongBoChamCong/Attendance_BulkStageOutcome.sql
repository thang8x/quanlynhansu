UPDATE s SET ValidationStatus=r.Status,IsUnmapped=r.Unmapped
FROM dbo.ChamCongImportStaging s JOIN OPENJSON(@Rows)
WITH (RowNumber int,Status varchar(20),Unmapped bit) r ON r.RowNumber=s.RowNumber WHERE s.DotDongBoId=@Id;
