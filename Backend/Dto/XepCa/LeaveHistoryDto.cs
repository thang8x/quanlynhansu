namespace HrmsApi.Dto.XepCa;

public sealed class LeaveHistoryDto
{
    public long Id { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public DateTime NgayDangKyLichNghi { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string LyDoNghi { get; set; } = string.Empty;
    public string LoaiNghiPhep { get; set; } = string.Empty;
    public string? TenLoaiNghi { get; set; }
    public decimal SoNgayNghi { get; set; }
    public string TinhTrang { get; set; } = string.Empty;
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
}
