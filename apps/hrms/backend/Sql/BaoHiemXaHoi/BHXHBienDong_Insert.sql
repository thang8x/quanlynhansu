SET NOCOUNT ON;

INSERT dbo.BHXHBienDong (
    MaNV, ThangNam, LoaiBienDong, MucLuongDongCu,
    MucLuongDongMoi, NgayApdung, GhiChu, MaDonViBHXH,
    MaLoaiBienDong, MaSoBHXH, TuThang, DenThang,
    NgayPhatSinh, NgayKeKhai, LyDoBienDong, MaQuyetDinh,
    LuongChucDanh, PhuCapTinhDong, KhoanBoSungTinhDong, TrangThai,
    NguonPhatSinh, MaThamChieuNguon, NgayTao, NguoiTao
)
OUTPUT inserted.MaBienDong, RTRIM(inserted.MaNV) AS MaNV, inserted.ThangNam, inserted.LoaiBienDong,
    inserted.MucLuongDongCu, inserted.MucLuongDongMoi, inserted.NgayApdung AS NgayApDung, inserted.GhiChu,
    inserted.MaDonViBHXH, inserted.MaLoaiBienDong, inserted.MaSoBHXH, inserted.TuThang,
    inserted.DenThang, inserted.NgayPhatSinh, inserted.NgayKeKhai, inserted.LyDoBienDong,
    inserted.MaQuyetDinh, inserted.LuongChucDanh, inserted.PhuCapTinhDong, inserted.KhoanBoSungTinhDong,
    inserted.TrangThai, inserted.NguonPhatSinh, inserted.MaThamChieuNguon, inserted.NgayTao,
    inserted.NguoiTao, inserted.NgayCapNhat, inserted.NguoiCapNhat
VALUES (
    @MaNV, @ThangNam, @LoaiBienDong, @MucLuongDongCu,
    @MucLuongDongMoi, @NgayApDung, @GhiChu, @MaDonViBHXH,
    @MaLoaiBienDong, @MaSoBHXH, @TuThang, @DenThang,
    @NgayPhatSinh, @NgayKeKhai, @LyDoBienDong, @MaQuyetDinh,
    @LuongChucDanh, @PhuCapTinhDong, @KhoanBoSungTinhDong, @TrangThai,
    @NguonPhatSinh, @MaThamChieuNguon, @Now, @Actor
);
