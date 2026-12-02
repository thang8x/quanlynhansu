-- Giữ nguyên các mã đang được module nhân viên sử dụng, kể cả khi chưa có FK.
IF EXISTS (SELECT 1 FROM NhanVien WITH (UPDLOCK, HOLDLOCK)
           WHERE DanToc = @MaKey OR TonGiao = @MaKey OR NoiSinh = @MaKey
              OR TrinhDoHocVan = @MaKey OR TrinhDoChuyenMon = @MaKey
              OR NoiCap = @MaKey OR NganHang = @MaKey)
    THROW 50011, 'DELETE_CONFLICT', 1;
DELETE FROM MasterCode WHERE MaKey = @MaKey;
SELECT @@ROWCOUNT;
