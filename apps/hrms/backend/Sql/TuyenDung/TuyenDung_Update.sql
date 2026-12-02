UPDATE TiepNhanNhanSu
SET NgayTiepNhanHoSo = @NgayTiepNhanHoSo,
    NgayTiepNhan = @NgayTiepNhan,
    NgaySinh = @NgaySinh,
    GhiChu = @GhiChu,
    SoCCCD = @SoCCCD,
    NgayCap = @NgayCap,
    NoiCap = @NoiCap,
    Ho = @Ho,
    TenDem = @TenDem,
    Ten = @Ten,
    GioiTinh = @GioiTinh,
    SoDienThoai = @SoDienThoai,
    Email = @Email,
    TongThuNhapThoaThuan = @TongThuNhapThoaThuan,
    LuongCoBan = @LuongCoBan,
    LuongThuViec = @LuongThuViec,
    MaBoPhanDuKien = @MaBoPhanDuKien,
    MaChucVuDuKien = @MaChucVuDuKien,
    NgayBatDauLamViec = @NgayBatDauLamViec,
    UpdatedAt = GETDATE(),
    UpdatedBy = @UserName
WHERE Id = @Id
  AND TrangThai IN ('1', '2');

SELECT @@ROWCOUNT;
