-- Public staging uses MaMay (varchar), MaNhanVien and the exact supplied DDL.
-- Device user/event live in the explicit metadata extension, not invented base columns.
UPDATE s SET TrangThai=CASE WHEN m.Employee IS NULL OR m.Employee<>s.MaNhanVien THEN 4 ELSE 1 END,
 ThongBaoLoi=CASE WHEN m.Employee IS NULL OR m.Employee<>s.MaNhanVien THEN 'ATTENDANCE_IMPORT_EMPLOYEE_MAPPING_REQUIRED' ELSE NULL END
FROM dbo.ChamCongImportStaging s
JOIN dbo.ChamCongImportStagingMetadata r ON r.ImportJobId=s.ImportJobId AND r.SoDong=s.SoDong
OUTER APPLY (
 SELECT CASE WHEN COUNT(DISTINCT TRIM(n.MaNhanVien))=1
 AND LEN(MIN(TRIM(n.MaNhanVien))) BETWEEN 1 AND 6 THEN MIN(TRIM(n.MaNhanVien)) END AS Employee
 FROM dbo.NhanVienMaChamCong n
 WHERE n.MaThietBi=TRY_CONVERT(int,s.MaMay) AND n.MaNguoiDungMay=r.MaNguoiDungMay
 AND n.TuNgay<=CAST(s.ThoiGianChamCong AS date)
 AND (n.DenNgay IS NULL OR n.DenNgay>=CAST(s.ThoiGianChamCong AS date))
) m WHERE s.ImportJobId=@Id AND s.TrangThai=0;
