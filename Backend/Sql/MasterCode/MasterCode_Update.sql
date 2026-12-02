-- Không thay đổi khóa hoặc chuyển danh mục của mã đang được tham chiếu.
UPDATE MasterCode SET TenGiaTri = @TenGiaTri WHERE MaKey = @MaKey;
SELECT @@ROWCOUNT;
