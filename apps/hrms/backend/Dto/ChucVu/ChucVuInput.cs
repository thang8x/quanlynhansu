namespace HrmsApi.Dto.ChucVu;

public class ChucVuInput
{
    public string MaChucVu { get; set; } = string.Empty;
    public string? MaBoPhan { get; set; }
    public string TenChucVu { get; set; } = string.Empty;
    public decimal? PhuCapChucVu { get; set; }
    public decimal? LuongCoBan { get; set; }
    public decimal? HeSoLuong { get; set; }
}
