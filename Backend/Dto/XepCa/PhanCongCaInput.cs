using System.ComponentModel.DataAnnotations;
namespace HrmsApi.Dto.XepCa;

public sealed class LockPhanCongCaInput
{
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    [StringLength(2)] public string? MaBoPhan { get; set; }
    [StringLength(6)] public string? MaNhanVien { get; set; }
}
