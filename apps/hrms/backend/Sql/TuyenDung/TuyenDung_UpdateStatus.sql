UPDATE TiepNhanNhanSu
SET TrangThai = @TrangThai,
    TiepNhan = @TiepNhan,
    NgayTiepNhan = CASE
        WHEN @TrangThai = '2' THEN COALESCE(NgayTiepNhan, CONVERT(date, GETDATE()))
        ELSE NgayTiepNhan
    END,
    UpdatedAt = GETDATE(),
    UpdatedBy = @UserName
WHERE Id = @Id
  AND TrangThai = @CurrentStatus;

SELECT @@ROWCOUNT;
