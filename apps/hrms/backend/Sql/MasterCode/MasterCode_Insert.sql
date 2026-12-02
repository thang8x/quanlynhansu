-- Chạy trong UnitOfWorks; khóa kiểm tra trùng được giữ đến commit.
IF EXISTS (SELECT 1 FROM MasterCode WITH (UPDLOCK, HOLDLOCK) WHERE MaKey = @MaKey)
    THROW 50010, 'DUPLICATE_MASTER_CODE', 1;
INSERT INTO MasterCode (MaKey, TenGiaTri) VALUES (@MaKey, @TenGiaTri);
SELECT @@ROWCOUNT;
