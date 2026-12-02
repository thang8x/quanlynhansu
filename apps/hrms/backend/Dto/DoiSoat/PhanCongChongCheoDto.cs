namespace HrmsApi.Dto.DoiSoat;

/// <summary>Thông tin hai phân công có khoảng thời gian giao nhau trong kỳ công.</summary>
public sealed class PhanCongChongCheoDto
{
    public string MaQuyTac { get; set; } = string.Empty;
    public string MaNhanVien { get; set; } = string.Empty;
    public string? MaBoPhan { get; set; }
    public DateTime NgayCong { get; set; }
    public long PhanCongCaId { get; set; }
    public long PhanCongCaLienQuanId { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public DateTime ThoiGianBatDauLienQuan { get; set; }
    public DateTime ThoiGianKetThucLienQuan { get; set; }
    public DateTime ThoiGianChongCheoTu { get; set; }
    public DateTime ThoiGianChongCheoDen { get; set; }
    public decimal SoGiayChongCheo { get; set; }
    public string TrangThaiDanhGia { get; set; } = string.Empty;
}
