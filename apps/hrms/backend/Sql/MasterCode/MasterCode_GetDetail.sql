SELECT MaKey, TenGiaTri, LEFT(MaKey, 2) AS PhanLoai
FROM MasterCode WHERE MaKey = @MaKey;
