UPDATE dbo.HopDongLaoDong
SET SoHopDongLaoDong = @SoHopDongLaoDong,
    MaLoaiHopDong = @MaLoaiHopDong,
    MaBoPhan = @MaBoPhan,
    MaChucVu = @MaChucVu,
    NgayKyHopDong = @NgayKyHopDong,
    NgayBatDau = @NgayBatDau,
    NgayKetThuc = @NgayKetThuc,
    LuongCoBan = @LuongCoBan,
    MucDongBHXH = @MucDongBHXH,
    LuongPhuCap = @LuongPhuCap,
    TongThuNhap = @TongThuNhap,
    LuongThuViec = @LuongThuViec,
    GhiChu = @GhiChu,
    UpdatedAt = SYSDATETIME(),
    UpdatedBy = @User
WHERE Id = @Id AND TrangThaiHopDong = 'DRAFT';
SELECT @@ROWCOUNT;
