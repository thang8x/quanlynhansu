SET NOCOUNT ON;

INSERT dbo.BHXHLoaiBienDong (
    MaLoaiBienDong, TenLoaiBienDong, NhomBienDong, MoTa,
    HuongBienDong, YeuCauMucLuongCu, YeuCauMucLuongMoi, YeuCauNgayApDung,
    YeuCauPheDuyet, ChoPhepTuDong, ThuTu, TrangThai,
    NgayTao, NguoiTao
)
OUTPUT inserted.MaLoaiBienDong, inserted.TenLoaiBienDong, inserted.NhomBienDong, inserted.MoTa,
    inserted.HuongBienDong, inserted.YeuCauMucLuongCu, inserted.YeuCauMucLuongMoi, inserted.YeuCauNgayApDung,
    inserted.YeuCauPheDuyet, inserted.ChoPhepTuDong, inserted.ThuTu, inserted.TrangThai,
    inserted.NgayTao, inserted.NguoiTao, inserted.NgayCapNhat, inserted.NguoiCapNhat
VALUES (
    @MaLoaiBienDong, @TenLoaiBienDong, @NhomBienDong, @MoTa,
    @HuongBienDong, @YeuCauMucLuongCu, @YeuCauMucLuongMoi, @YeuCauNgayApDung,
    @YeuCauPheDuyet, @ChoPhepTuDong, @ThuTu, @TrangThai,
    @Now, @Actor
);
