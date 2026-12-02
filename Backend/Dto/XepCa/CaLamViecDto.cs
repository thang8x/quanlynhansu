namespace HrmsApi.Dto.XepCa;

public sealed class CaLamViecDto
{
    public string MaCa { get; set; } = string.Empty;
    public string TenCa { get; set; } = string.Empty;
    public string KyHieuCa { get; set; } = string.Empty;
    public string LoaiHinhLamViec { get; set; } = string.Empty;
    public string LoaiCa { get; set; } = string.Empty;
    public TimeSpan? GioBatDau { get; set; }
    public TimeSpan? GioKetThuc { get; set; }
    public bool QuaNgay { get; set; }
    public decimal? SoGioLam { get; set; }
    public int? SoPhutNghi { get; set; }
    public bool TinhCaDem { get; set; }
    public bool ChoPhepOT { get; set; }
    public bool TinhNgayLe { get; set; }
    public string? MaBoPhan { get; set; }
    public bool IsActive { get; set; }
}
