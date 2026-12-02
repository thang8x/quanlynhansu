UPDATE TiepNhanNhanSu
SET NgayBatDauLamViec = @NgayBatDauLamViec,
    TrangThai = '5',
    TiepNhan = 1,
    MaNhanVien = @MaNhanVien,
    UpdatedAt = GETDATE(),
    UpdatedBy = @UserName
WHERE Id = @Id
  AND TrangThai = '2'
  AND @NgayBatDauLamViec >= COALESCE(NgayTiepNhan, NgayTiepNhanHoSo, @NgayBatDauLamViec);

SELECT @@ROWCOUNT;
