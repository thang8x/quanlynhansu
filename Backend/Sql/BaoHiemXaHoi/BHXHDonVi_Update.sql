SET NOCOUNT ON;

UPDATE dbo.BHXHDonVi
SET MaDonVi = @MaDonVi,
    MaCoQuanBHXH = @MaCoQuanBHXH,
    MaDinhDanhLienThong = @MaDinhDanhLienThong,
    TenDonVi = @TenDonVi,
    CapDonVi = @CapDonVi,
    IdDonViCha = @IdDonViCha,
    TenTinhThanh = @TenTinhThanh,
    DiaChi = @DiaChi,
    DienThoai = @DienThoai,
    Email = @Email,
    NgayHieuLuc = @NgayHieuLuc,
    NgayHetHieuLuc = @NgayHetHieuLuc,
    TrangThai = COALESCE(@TrangThai, TrangThai),
    NguonDuLieu = @NguonDuLieu,
    NgayDongBo = @NgayDongBo,
    NgayCapNhat = SYSDATETIME()
OUTPUT inserted.Id, inserted.MaDonVi, inserted.MaCoQuanBHXH, inserted.MaDinhDanhLienThong,
    inserted.TenDonVi, inserted.CapDonVi, inserted.IdDonViCha, inserted.TenTinhThanh,
    inserted.DiaChi, inserted.DienThoai, inserted.Email, inserted.NgayHieuLuc,
    inserted.NgayHetHieuLuc, inserted.TrangThai, inserted.NguonDuLieu, inserted.NgayDongBo,
    inserted.NgayTao, inserted.NgayCapNhat
WHERE Id = @Id;
