using HotChocolate.Authorization;
using HrmsApi.Constants;

namespace HrmsApi.Dto.BangCongThang;

public sealed class BangCongThangDto
{
    public long Id { get; set; }
    public long KyChamCongId { get; set; }
    public int Nam { get; set; }
    public int Thang { get; set; }
    public DateTime? TuNgay { get; set; }
    public DateTime? DenNgay { get; set; }
    public DateTime? NgayChot { get; set; }
    public string? NguoiChot { get; set; }
    public DateTime? NgayKhoa { get; set; }
    public string? NguoiKhoa { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string MaNhanVien { get; set; } = string.Empty;
    public string? Ho { get; set; }
    public string? Ten { get; set; }
    public string? TenDem { get; set; }
    public string? GioiTinh { get; set; }
    public DateTime? NgaySinh { get; set; }
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public string? Email { get; set; }
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public string? SoDienThoai { get; set; }
    public string MaBoPhan { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVu { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public decimal? SoNgayCongChuan { get; set; }
    public decimal? SoNgayCongThucTe { get; set; }
    public int? SoNgayDiMuon { get; set; }
    public int? SoNgayVeSom { get; set; }
    public long? SoPhutDiMuon { get; set; }
    public long? SoPhutVeSom { get; set; }
    public long? SoPhutQuaDem { get; set; }
    public decimal? SoNgayNghi { get; set; }
    public long? SoPhutTangCa { get; set; }
    public decimal? SoNgayTangCa { get; set; }
    public decimal? SoNgayNghiHuongLuong { get; set; }
    public decimal? SoNgayNghiKhongHuongLuong { get; set; }
    public decimal? SoNgayNghiChinhSach { get; set; }
    public decimal? SoNgayNghiBu { get; set; }
    public decimal? TongSoNgayHuongLuong { get; set; }
}
