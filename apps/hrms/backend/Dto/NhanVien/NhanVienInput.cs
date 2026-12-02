using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.NhanVien;

public class NhanVienTuTuyenDungInput
{
    [Range(1, long.MaxValue)] public long TuyenDungId { get; set; }
    [Required] public NhanVienCreateInput ThongTinNhanVien { get; set; } = new();
    [RegularExpression(@"\A[0-9]{6}\z")]
    public string? MaNhanVienQuanLy { get; set; }
}

// The server owns generated employee codes and audit fields.
public class NhanVienCreateInput : NhanVienRelatedInput
{
    [Required]
    [StringLength(6)]
    public string MaNhanVien { get; set; } = string.Empty;
    [Required]
    [StringLength(10)]
    public string Ho { get; set; } = string.Empty;
    [Required]
    [StringLength(30)]
    public string TenDem { get; set; } = string.Empty;
    [Required]
    [StringLength(20)]
    public string Ten { get; set; } = string.Empty;
    [Required]
    [StringLength(1)]
    public string GioiTinh { get; set; } = string.Empty;
    [Required]
    public DateTime NgaySinh { get; set; }

    [Required]
    [StringLength(5)]
    public string DanToc { get; set; } = string.Empty;
    [Required]
    [StringLength(5)]
    public string TonGiao { get; set; } = string.Empty;

    [Required]
    [StringLength(5)]
    public string NoiSinh { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string DiaChiThuongTru { get; set; } = string.Empty;
    [StringLength(100)]
    public string? DiaChiLienHe { get; set; }
    [StringLength(100)]
    public string? Email { get; set; }
    [StringLength(13)]
    public string? SoDienThoai { get; set; }
    [Required]
    [StringLength(5)]
    public string TrinhDoHocVan { get; set; } = string.Empty;
    [Required]
    [StringLength(5)]
    public string TrinhDoChuyenMon { get; set; } = string.Empty;
    [Required]
    [StringLength(20)]
    public string CCCD { get; set; } = string.Empty;
    [Required]
    public DateTime NgayCap { get; set; }
    [Required]
    [StringLength(5)]
    public string NoiCap { get; set; } = string.Empty;
    [Required]
    public DateTime NgayTuyenDung { get; set; }
    [StringLength(20)]
    public string? SoTaiKhoanNganHang { get; set; }
    [StringLength(5)]
    public string? NganHang { get; set; }
    [StringLength(20)]
    public string? SoBaoHiemXaHoi { get; set; }
    [StringLength(20)]
    public string? MaSoThueCaNhan { get; set; }
    public DateTime? NgayCapMaSo { get; set; }
    [Range(0, int.MaxValue)]
    public int? SoNguoiPhuThuoc { get; set; }
    [StringLength(1)]
    public string? TrangThaiNhanVien { get; set; }
    public DateTime? NgayNghiViec { get; set; }
}

public class NhanVienUpdateInput : NhanVienCreateInput
{
    [Required]
    public string MaNhanVien { get; set; } = string.Empty;
}
