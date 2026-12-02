SELECT COUNT_BIG(*) FROM dbo.ChamCongImportStaging
WHERE ImportJobId=@Id AND (@Status IS NULL OR TrangThai=@Status);
SELECT Id,SoDong AS LineNumber,MaNhanVien AS EmployeeCode,ThoiGianChamCong AS PunchTime,
 MaMay AS MachineCode,TrangThai,ThongBaoLoi AS ErrorMessage
FROM dbo.ChamCongImportStaging
WHERE ImportJobId=@Id AND (@Status IS NULL OR TrangThai=@Status)
ORDER BY Id OFFSET @Skip ROWS FETCH NEXT @Take ROWS ONLY;
