-- Giữ nguyên thông tin tạo. Điều kiện trạng thái ngăn ghi đè khi trạng thái đã thay đổi.
UPDATE dbo.ServiceChargeMaster
SET KyLuong=@KyLuong, Thang=@Thang, Nam=@Nam, QuyScThangTruoc=@QuyScThangTruoc,
    QuyScThang=@QuyScThang, TrangThai=@TrangThai, UpdatedBy=@UpdatedBy, UpdatedAt=@UpdatedAt
OUTPUT INSERTED.*
WHERE Id=@Id AND TrangThai=@ExpectedStatus;
