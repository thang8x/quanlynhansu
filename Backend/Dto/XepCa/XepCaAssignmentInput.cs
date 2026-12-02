using System.ComponentModel.DataAnnotations;
namespace HrmsApi.Dto.XepCa;

public class PhanCongCaInput
{
    [StringLength(2)] public string? MaBoPhan { get; set; }
    [StringLength(4)] public string? MaChucVu { get; set; }

    [Required, StringLength(6)] public string MaNhanVien { get; set; } = string.Empty;

    public DateTime NgayLamViec { get; set; }
    [Required, StringLength(5)] public string MaCa { get; set; } = string.Empty;

    public TimeSpan GioBatDau { get; set; }

    public TimeSpan GioKetThuc { get; set; }

    [StringLength(500)] public string? GhiChu { get; set; }
}
public sealed class UpdatePhanCongCaInput : PhanCongCaInput
{
    public long Id { get; set; }
    public bool ToanCa { get; set; }
    [StringLength(5)] public string? MaLoaiNghiPhep { get; set; }
}

public sealed class PhanCongHangLoatRowInput
{
    public DateTime NgayLamViec { get; set; }

    [Required, StringLength(6)] public string MaNhanVien { get; set; } = string.Empty;

    [Required, StringLength(5)] public string MaCa { get; set; } = string.Empty;

    [StringLength(2)] public string? MaBoPhan { get; set; }

    [StringLength(4)] public string? MaChucVu { get; set; }

    public DateTime ThoiGianBatDau { get; set; }

    public DateTime ThoiGianKetThuc { get; set; }

    [StringLength(1)] public string TrangThai { get; set; } = "2";

    [StringLength(1)] public string NguonPhanCong { get; set; } = "1";

    [StringLength(500)] public string? GhiChu { get; set; }
}

public sealed class PhanCongHangLoatInput
{
    [StringLength(2)] public string? MaBoPhan { get; set; }
    public List<string>? DanhSachMaNhanVien { get; set; } = [];
    public List<PhanCongHangLoatRowInput> DanhSachPhanCong { get; set; } = [];
    public DateTime? TuNgay { get; set; }
    public DateTime? DenNgay { get; set; }
    [StringLength(5)] public string? MaCa { get; set; } = string.Empty;
    public TimeSpan? GioBatDau { get; set; }
    public TimeSpan? GioKetThuc { get; set; }
    [Range(1, 4)] public int? NguonPhanCong { get; set; } = 1;
    [StringLength(500)] public string? GhiChu { get; set; }
}
public sealed class ApDungMauLichInput
{
    [Required, StringLength(20)] public string MaMau { get; set; } = string.Empty;
    public List<string> DanhSachMaNhanVien { get; set; } = [];
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
}
public sealed class PhanCongCaLoiDto
{
    public string MaNhanVien { get; set; } = string.Empty;
    public DateTime NgayLamViec { get; set; }
    public string Message { get; set; } = string.Empty;
    // Repository only: SQL produces one row per attempted assignment.
    [HotChocolate.GraphQLIgnore] public long? Id { get; set; }
}
public sealed class PhanCongHangLoatDto
{
    public int TongSo { get; set; }
    public int ThanhCong { get; set; }
    public int ThatBai { get; set; }
    public List<PhanCongCaLoiDto> Loi { get; set; } = [];
}
public sealed class NhanVienXepCaDto
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string MaBoPhan { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVu { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public bool IsActive { get; set; }
}
public sealed class NhanVienChuaXepCaRowDto
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string MaBoPhan { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVu { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public DateTime NgayLamViec { get; set; }
}
public sealed class NhanVienChuaXepCaDto
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string MaBoPhan { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVu { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public List<DateTime> DanhSachNgayXepCa { get; set; } = [];
}
public sealed class YeuCauDoiCaInput
{
    public DateTime NgayLamViec { get; set; }
    [Required, StringLength(6)] public string MaNhanVienDoi { get; set; } = string.Empty;
    [Required, StringLength(5)] public string MaCaMoi { get; set; } = string.Empty;
    [StringLength(500)] public string? LyDo { get; set; }
}
