SET NOCOUNT ON;

UPDATE dbo.BHXHLoaiBienDong
SET TenLoaiBienDong = @TenLoaiBienDong,
    NhomBienDong = @NhomBienDong,
    MoTa = @MoTa,
    HuongBienDong = @HuongBienDong,
    YeuCauMucLuongCu = @YeuCauMucLuongCu,
    YeuCauMucLuongMoi = @YeuCauMucLuongMoi,
    YeuCauNgayApDung = @YeuCauNgayApDung,
    YeuCauPheDuyet = @YeuCauPheDuyet,
    ChoPhepTuDong = @ChoPhepTuDong,
    ThuTu = @ThuTu,
    TrangThai = @TrangThai,
    NgayCapNhat = @Now,
    NguoiCapNhat = @Actor
OUTPUT inserted.MaLoaiBienDong, inserted.TenLoaiBienDong, inserted.NhomBienDong, inserted.MoTa,
    inserted.HuongBienDong, inserted.YeuCauMucLuongCu, inserted.YeuCauMucLuongMoi, inserted.YeuCauNgayApDung,
    inserted.YeuCauPheDuyet, inserted.ChoPhepTuDong, inserted.ThuTu, inserted.TrangThai,
    inserted.NgayTao, inserted.NguoiTao, inserted.NgayCapNhat, inserted.NguoiCapNhat
WHERE MaLoaiBienDong = @MaLoaiBienDong;
