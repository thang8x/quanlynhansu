INSERT dbo.HopDongLaoDong
(Id, MaNhanVien, SoHopDongLaoDong, MaLoaiHopDong, MaBoPhan, MaChucVu, NgayKyHopDong, NgayBatDau, NgayKetThuc,
 LuongCoBan, MucDongBHXH, LuongPhuCap, TongThuNhap, LuongThuViec, TrangThaiHopDong, GhiChu, CreatedAt, CreatedBy)
VALUES
(@Id, @MaNhanVien, @SoHopDongLaoDong, @MaLoaiHopDong, @MaBoPhan, @MaChucVu, @NgayKyHopDong, @NgayBatDau, @NgayKetThuc,
 @LuongCoBan, @MucDongBHXH, @LuongPhuCap, @TongThuNhap, @LuongThuViec, 'DRAFT', @GhiChu, SYSDATETIME(), @User);
SELECT @Id;
