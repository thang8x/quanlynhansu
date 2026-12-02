using System.ComponentModel.DataAnnotations;
using HotChocolate.Types;

namespace HrmsApi.Dto.CauHinhPhuCapChucVu;

public class CauHinhPhuCapChucVuInput
{
    public long Id { get; set; }

    [StringLength(2)]
    public string? MaBoPhan { get; set; }

    [Required, StringLength(4)]
    public string MaChucVu { get; set; } = "";

    [Required, StringLength(5)]
    public string MaPhuCap { get; set; } = "";

    [Required, StringLength(1)]
    public string LoaiApDung { get; set; } = "";

    public decimal SoTien { get; set; }
    public decimal TyLe { get; set; }

    [StringLength(1)]
    public string? MucTinh { get; set; }

    public bool BatBuoc { get; set; }
    public bool IsActive { get; set; }

    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime NgayHieuLuc { get; set; }

    [GraphQLType(typeof(DateType))]
    public DateTime? NgayHetHieuLuc { get; set; }

    [StringLength(500)]
    public string? GhiChu { get; set; }
}

