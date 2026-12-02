SET NOCOUNT ON;

SELECT MaLoaiBienDong, TenLoaiBienDong, NhomBienDong, MoTa,
    HuongBienDong, YeuCauMucLuongCu, YeuCauMucLuongMoi, YeuCauNgayApDung,
    YeuCauPheDuyet, ChoPhepTuDong, ThuTu, TrangThai,
    NgayTao, NguoiTao, NgayCapNhat, NguoiCapNhat
FROM dbo.BHXHLoaiBienDong
WHERE MaLoaiBienDong = @MaLoaiBienDong;
