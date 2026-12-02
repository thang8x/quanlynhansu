INSERT INTO TiepNhanNhanSu
(
    NgayTiepNhanHoSo, NgayTiepNhan, NgaySinh, GhiChu, Ho, TenDem, Ten, GioiTinh, SoDienThoai, Email,SoCCCD, NgayCap, NoiCap,
    TongThuNhapThoaThuan, LuongCoBan, LuongThuViec, TiepNhan,
    MaBoPhanDuKien, MaChucVuDuKien, NgayBatDauLamViec, TrangThai,
    CreatedAt, CreatedBy
)
OUTPUT INSERTED.Id
VALUES
(
    @NgayTiepNhanHoSo, @NgayTiepNhan, @NgaySinh, @GhiChu, @Ho, @TenDem, @Ten, @GioiTinh, @SoDienThoai, @Email, @SoCCCD, @NgayCap, @NoiCap,
    @TongThuNhapThoaThuan, @LuongCoBan, @LuongThuViec, 0,
    @MaBoPhanDuKien, @MaChucVuDuKien, @NgayBatDauLamViec, '1',
    GETDATE(), @UserName
);
