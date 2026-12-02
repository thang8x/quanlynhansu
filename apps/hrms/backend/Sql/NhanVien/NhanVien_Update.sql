UPDATE NhanVien
SET
    Ho = @Ho,
    TenDem = @TenDem,
    Ten = @Ten,
    GioiTinh = @GioiTinh,
    NgaySinh = @NgaySinh,
    DanToc = @DanToc,
    TonGiao = @TonGiao,
    NoiSinh = @NoiSinh,
    DiaChiThuongTru = @DiaChiThuongTru,
    DiaChiLienHe = @DiaChiLienHe,
    Email = @Email,
    SoDienThoai = @SoDienThoai,
    TrinhDoHocVan = @TrinhDoHocVan,
    TrinhDoChuyenMon = @TrinhDoChuyenMon,
    CCCD = @CCCD,
    NgayCap = @NgayCap,
    NoiCap = @NoiCap,
    NgayTuyenDung = @NgayTuyenDung,
    SoTaiKhoanNganHang = @SoTaiKhoanNganHang,
    NganHang = @NganHang,
    SoBaoHiemXaHoi = @SoBaoHiemXaHoi,
    MaSoThueCaNhan = @MaSoThueCaNhan,
    NgayCapMaSo = @NgayCapMaSo,
    SoNguoiPhuThuoc = @SoNguoiPhuThuoc,
    TrangThaiNhanVien = @TrangThaiNhanVien,
    NgayNghiViec = @NgayNghiViec,
    UpdatedAt = GETDATE(),
    UpdatedBy = @UpdatedBy
WHERE MaNhanVien = @MaNhanVien;

SELECT @@ROWCOUNT AS AffectedRows;
