SET NOCOUNT ON;

SELECT MaBienDong, RTRIM(MaNV) AS MaNV, ThangNam, LoaiBienDong,
    MucLuongDongCu, MucLuongDongMoi, NgayApdung AS NgayApDung, GhiChu,
    MaDonViBHXH, MaLoaiBienDong, MaSoBHXH, TuThang,
    DenThang, NgayPhatSinh, NgayKeKhai, LyDoBienDong,
    MaQuyetDinh, LuongChucDanh, PhuCapTinhDong, KhoanBoSungTinhDong,
    TrangThai, NguonPhatSinh, MaThamChieuNguon, NgayTao,
    NguoiTao, NgayCapNhat, NguoiCapNhat
FROM dbo.BHXHBienDong
WHERE MaBienDong = @MaBienDong;
