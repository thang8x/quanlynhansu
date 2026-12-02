UPDATE dbo.BHXHHoSoNhanVien
SET NgayChotSoBHXH = @NgayChotSoBHXH,
    NgayNghiViec = @NgayNghiViec,
    SoQuyetDinh = @SoQuyetDinh,
    TrangThaiSo = N'CHOT_SO',
    UpdatedAt = @Now,
    UpdatedBy = @Actor
WHERE MaNV = @MaNV;

SELECT @@ROWCOUNT;
