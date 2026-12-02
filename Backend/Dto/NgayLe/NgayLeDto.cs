namespace HrmsApi.Dto.NgayLe;

public sealed class NgayLeInput
{
    public string TenNgayLe { get; set; } = "";
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public short Nam { get; set; }
    public string LoaiNgayLe { get; set; } = "";
    public string? GhiChu { get; set; }
    public bool TrangThai { get; set; } = true;
}
public sealed class NgayLeDto
{
    public long Id { get; set; }
    public string TenNgayLe { get; set; } = "";
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public short Nam { get; set; }
    public string LoaiNgayLe { get; set; } = "";
    public string? GhiChu { get; set; }
    public bool TrangThai { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
}
