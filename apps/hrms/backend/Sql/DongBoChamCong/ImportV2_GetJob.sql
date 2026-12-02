SELECT j.Id AS JobId,j.TrangThai AS Status,j.TenFile AS FileName,j.TongDong AS TotalLines,j.HopLe AS Valid,
 m.TrungTrongFile AS DuplicateInFile,m.DaTonTai AS AlreadyExists,j.Loi AS Invalid,j.DaImport AS Imported,
 m.LastProcessedLine,j.CreatedAt,j.CompletedAt,j.ErrorMessage
FROM dbo.ChamCongImportJob j WITH(HOLDLOCK)
JOIN dbo.ChamCongImportJobMetadata m WITH(HOLDLOCK) ON m.ImportJobId=j.Id
WHERE j.Id=@Id AND m.CreatedBy COLLATE Latin1_General_100_BIN2=@Actor OPTION(FORCE ORDER,LOOP JOIN);
