UPDATE dbo.BHXHHoSoNhanVien
SET NgayCapSo = @NgayCapSo,
    UpdatedAt = @Now,
    UpdatedBy = @Actor
WHERE MaNV = @MaNV;

SELECT @@ROWCOUNT;
