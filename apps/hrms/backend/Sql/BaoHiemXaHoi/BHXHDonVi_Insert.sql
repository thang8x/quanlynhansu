SET NOCOUNT ON;

INSERT dbo.BHXHDonVi (
    MaDonVi, MaCoQuanBHXH, MaDinhDanhLienThong, TenDonVi,
    CapDonVi, IdDonViCha, TenTinhThanh, DiaChi,
    DienThoai, Email, NgayHieuLuc, NgayHetHieuLuc,
    TrangThai, NguonDuLieu, NgayDongBo
)
OUTPUT inserted.Id, inserted.MaDonVi, inserted.MaCoQuanBHXH, inserted.MaDinhDanhLienThong,
    inserted.TenDonVi, inserted.CapDonVi, inserted.IdDonViCha, inserted.TenTinhThanh,
    inserted.DiaChi, inserted.DienThoai, inserted.Email, inserted.NgayHieuLuc,
    inserted.NgayHetHieuLuc, inserted.TrangThai, inserted.NguonDuLieu, inserted.NgayDongBo,
    inserted.NgayTao, inserted.NgayCapNhat
VALUES (
    @MaDonVi, @MaCoQuanBHXH, @MaDinhDanhLienThong, @TenDonVi,
    @CapDonVi, @IdDonViCha, @TenTinhThanh, @DiaChi,
    @DienThoai, @Email, @NgayHieuLuc, @NgayHetHieuLuc,
    COALESCE(@TrangThai, 'ACTIVE'), @NguonDuLieu, @NgayDongBo
);
