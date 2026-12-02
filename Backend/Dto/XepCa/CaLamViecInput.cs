using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.XepCa;

public sealed class CaLamViecInput
{
    [Required, StringLength(5)] public string MaCa { get; set; } = string.Empty;
    [Required, StringLength(100)] public string TenCa { get; set; } = string.Empty;
    [StringLength(10)] public string? KyHieuCa { get; set; }
    [Required, StringLength(1)] public string LoaiHinhLamViec { get; set; } = string.Empty;
    [Required, StringLength(1)] public string LoaiCa { get; set; } = string.Empty;
    public TimeSpan? GioBatDau { get; set; }
    public TimeSpan? GioKetThuc { get; set; }
    public bool QuaNgay { get; set; }
    public decimal? SoGioLam { get; set; }
    public int? SoPhutNghi { get; set; }
    public bool TinhCaDem { get; set; }
    public bool ChoPhepOT { get; set; }
    public bool TinhNgayLe { get; set; }
    [StringLength(2)] public string? MaBoPhan { get; set; }
    public bool IsActive { get; set; }
}