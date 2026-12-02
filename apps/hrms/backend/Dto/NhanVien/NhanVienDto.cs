namespace HrmsApi.Dto.NhanVien;

// Shared detail model for employee lists and edit screens.
public class NhanVienDto
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string? Ho { get; set; }
    public string? TenDem { get; set; }
    public string? Ten { get; set; }
    public string? GioiTinh { get; set; }
    public DateTime? NgaySinh { get; set; }
    public string? DanToc { get; set; }
    public string? TonGiao { get; set; }
    public string? NoiSinh { get; set; }
    public string? DiaChiThuongTru { get; set; }
    public string? DiaChiLienHe { get; set; }
    public string? Email { get; set; }
    public string? SoDienThoai { get; set; }
    public string? TrinhDoHocVan { get; set; }
    public string? TrinhDoChuyenMon { get; set; }
    public string? CCCD { get; set; }
    public DateTime? NgayCap { get; set; }
    public string? NoiCap { get; set; }
    public DateTime? NgayTuyenDung { get; set; }
    public string? SoTaiKhoanNganHang { get; set; }
    public string? NganHang { get; set; }
    public string? SoBaoHiemXaHoi { get; set; }
    public string? MaSoThueCaNhan { get; set; }
    public DateTime? NgayCapMaSo { get; set; }
    public int? SoNguoiPhuThuoc { get; set; }
    public string? TrangThaiNhanVien { get; set; }
    public DateTime? NgayNghiViec { get; set; }
    public string? TenDanToc { get; set; }
    public string? TenTonGiao { get; set; }
    public string? TenNoiSinh { get; set; }
    public string? TenTrinhDoHocVan { get; set; }
    public string? TenTrinhDoChuyenMon { get; set; }
    public string? TenNoiCap { get; set; }
    public string? TenNganHang { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public string? CreatedBy { get; set; }
    public string? UpdatedBy { get; set; }
    public DateTime? CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class NhanVienPayload
{
    public string MaNhanVien { get; set; } = string.Empty;
}
