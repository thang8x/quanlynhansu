namespace HrmsApi.Dto.KyChamCong;

public sealed class KyChamCongInput
{
    public short Nam { get; set; }
    public byte Thang { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string? GhiChu { get; set; }
}
public sealed class KyChamCongDto
{
    public long Id { get; set; }
    public string MaKy { get; set; } = "";
    public short Nam { get; set; }
    public byte Thang { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string TrangThai { get; set; } = "";
    public DateTime? NgayChot { get; set; }
    public string? NguoiChot { get; set; }
    public DateTime? NgayKhoa { get; set; }
    public string? NguoiKhoa { get; set; }
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
}
