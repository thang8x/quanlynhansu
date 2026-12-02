SET NOCOUNT ON;

SELECT Id, MaDonVi, MaCoQuanBHXH, MaDinhDanhLienThong,
    TenDonVi, CapDonVi, IdDonViCha, TenTinhThanh,
    DiaChi, DienThoai, Email, NgayHieuLuc,
    NgayHetHieuLuc, TrangThai, NguonDuLieu, NgayDongBo,
    NgayTao, NgayCapNhat
FROM dbo.BHXHDonVi
WHERE Id = @Id;
