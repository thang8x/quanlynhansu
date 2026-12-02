SET NOCOUNT ON;

SELECT COUNT_BIG(*)
FROM dbo.BHXHLoaiBienDong
WHERE (@NhomBienDong IS NULL OR NhomBienDong = @NhomBienDong)
  AND (@TrangThai IS NULL OR TrangThai = @TrangThai);

SELECT MaLoaiBienDong, TenLoaiBienDong, NhomBienDong, MoTa,
    HuongBienDong, YeuCauMucLuongCu, YeuCauMucLuongMoi, YeuCauNgayApDung,
    YeuCauPheDuyet, ChoPhepTuDong, ThuTu, TrangThai,
    NgayTao, NguoiTao, NgayCapNhat, NguoiCapNhat
FROM dbo.BHXHLoaiBienDong
WHERE (@NhomBienDong IS NULL OR NhomBienDong = @NhomBienDong)
  AND (@TrangThai IS NULL OR TrangThai = @TrangThai)
ORDER BY ThuTu, MaLoaiBienDong
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
