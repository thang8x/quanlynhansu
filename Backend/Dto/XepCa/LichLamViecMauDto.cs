using System.ComponentModel.DataAnnotations;
namespace HrmsApi.Dto.XepCa;

public sealed class LichLamViecMauDto
{
    public long Id { get; set; }
    public string MaMau { get; set; } = string.Empty;
    public string TenMau { get; set; } = string.Empty;
    public string? MaBoPhan { get; set; }
    public int ThuTrongTuan { get; set; }
    public string MaCa { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}
public sealed class NgayLichLamViecMauInput
{
    [Range(2, 8)] public int ThuTrongTuan { get; set; }
    [Required, StringLength(5)] public string MaCa { get; set; } = string.Empty;
}
public sealed class LichLamViecMauInput
{
    [Required, StringLength(20)] public string MaMau { get; set; } = string.Empty;
    [Required, StringLength(100)] public string TenMau { get; set; } = string.Empty;
    [StringLength(2)] public string? MaBoPhan { get; set; }
    public bool IsActive { get; set; } = true;
    public List<NgayLichLamViecMauInput> NgayTrongTuan { get; set; } = [];
}

