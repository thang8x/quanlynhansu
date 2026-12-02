using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.XepCa;

public sealed class LichXoayCaInput
{
    [Required, StringLength(2)] public string MaBoPhan { get; set; } = string.Empty;
    public DateOnly TuNgay { get; set; }
    public DateOnly DenNgay { get; set; }
}

public sealed class LichXoayCaResultDto
{
    public string MaBoPhan { get; set; } = string.Empty;
    public DateOnly TuNgay { get; set; }
    public DateOnly DenNgay { get; set; }
    public int SoPhanCong { get; set; }
    public int SoCaLamViec { get; set; }
    public int SoNgayDO000 { get; set; }
    public bool DuDinhBien { get; set; }
    public bool TatCaNhanVienDuSauNgay { get; set; }
    public List<LichXoayCaRowDto> PhanCong { get; set; } = [];
    public List<LichXoayCaThieuDto> ThieuDinhBien { get; set; } = [];
    public List<LichXoayCaNhanVienDto> NhanVien { get; set; } = [];
    public List<string> CanhBao { get; set; } = [];
}

public sealed class LichXoayCaRowDto
{
    public long Id { get; set; }
    public DateTime NgayLamViec { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string? MaNhanVienThaThe { get; set; }
    public string MaNhanVienLamViec
    {
        get { return MaNhanVien; }
    }
    public string MaCa { get; set; } = string.Empty;
    public string MaBoPhan { get; set; } = string.Empty;
    public string? MaChucVu { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public decimal GioCongChuan { get; set; } = 8m;
    public decimal HeSoCa { get; set; } = 1m;
    public string TrangThai { get; set; } = "A";
    public string NguonPhanCong { get; set; } = "A";
    public bool IsLocked { get; set; } = true;
}

public sealed class LichXoayCaThieuDto
{
    public DateTime NgayLamViec { get; set; }
    public string MaCa { get; set; } = string.Empty;
    public int SoLuongToiThieu { get; set; }
    public int SoLuongToiDa { get; set; }
    public int SoLuongDaXep { get; set; }
    public int SoLuongThieu { get; set; }
}

public sealed class LichXoayCaNhanVienDto
{
    public string MaNhanVien { get; set; } = string.Empty;
    public int SoNgayDaXep { get; set; }
    public int SoNgayConThieu { get; set; }
    public List<DateTime> NgayNghi { get; set; } = [];
}

// Repository snapshots used by the planner, not client input.
public sealed class RotationEmployee
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string? MaChucVu { get; set; }
    public DateTime? NgayNghiViec { get; set; }
    public int SoCaTruocDo { get; set; }
}

public sealed class RotationDemand
{
    public int Id { get; set; }
    public string MaCa { get; set; } = string.Empty;
    public DateTime? NgayApDung { get; set; }
    public int? ThuTrongTuan { get; set; }
    public int SoLuongToiThieu { get; set; }
    public int SoLuongToiDa { get; set; }
}

public sealed class RotationFixedShift
{
    public int Id { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string MaCa { get; set; } = string.Empty;
    public DateTime NgayBatDau { get; set; }
    public DateTime? NgayKetThuc { get; set; }
    public string? NhanVienThayTheUuTienId { get; set; }
}

public sealed class RotationExistingSchedule
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string? MaNhanVienThaThe { get; set; }
    public string? MaBoPhan { get; set; }
    public string MaCa { get; set; } = string.Empty;
    public DateTime NgayLamViec { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public string MaNhanVienLamViec
    {
        get { return MaNhanVien; }
    }
}
