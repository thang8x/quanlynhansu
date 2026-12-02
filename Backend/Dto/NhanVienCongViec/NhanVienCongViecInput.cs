namespace HrmsApi.Dto.NhanVienCongViec;

public class NhanVienCongViecInput
{
    public string MaNhanVien { get; set; } = string.Empty;
    public string MaBoPhan { get; set; } = string.Empty;
    public string MaChucVu { get; set; } = string.Empty;
    public DateTime? NgayBoNhiem { get; set; }
    public DateTime? NgayKetThuc { get; set; }
    public string? MaNhanVienQuanLy { get; set; }
    public bool? IsActive { get; set; }
}
