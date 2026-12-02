SELECT P.*, M.TenGiaTri AS TenPhuCap
FROM dbo.HopDongLaoDongPhuCap P
LEFT JOIN dbo.MasterCode M ON M.MaKey = P.MaPhuCap
WHERE P.MaHopDong = @Id ORDER BY P.MaPhuCap;
