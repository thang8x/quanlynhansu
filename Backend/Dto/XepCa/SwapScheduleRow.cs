namespace HrmsApi.Dto.XepCa;

public sealed class SwapScheduleRow
{
    public string? LoaiCa { get; set; }
    public string? MaBoPhanCa { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool? CaIsActive { get; set; }
    public long Id { get; set; }
    public DateTime NgayLamViec { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string? MaNhanVienThaThe { get; set; }
    public decimal GioCongChuan { get; set; }
    public decimal HeSoCa { get; set; }
    public bool IsLocked { get; set; }
    public string HoTen { get; set; } = string.Empty;
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public string MaCa { get; set; } = string.Empty;
    public string? TenCa { get; set; }
    public string? KyHieuCa { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public bool QuaNgay { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string NguonPhanCong { get; set; } = string.Empty;
    public bool? ToanCa { get; set; }
    public string? MaLoaiNghiPhep { get; set; }
    public string? GhiChu { get; set; }
}


