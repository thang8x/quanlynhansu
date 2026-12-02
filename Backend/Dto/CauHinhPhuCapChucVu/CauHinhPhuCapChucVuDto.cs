using HotChocolate.Types;

namespace HrmsApi.Dto.CauHinhPhuCapChucVu;

public class CauHinhPhuCapChucVuDto
{
    public long Id { get; set; }
    public string? MaBoPhan { get; set; }
    public string MaChucVu { get; set; } = "";
    public string MaPhuCap { get; set; } = "";
    public string? TenPhuCap { get; set; }
    public string LoaiApDung { get; set; } = "";
    public decimal SoTien { get; set; }
    public decimal TyLe { get; set; }
    public string? MucTinh { get; set; }
    public bool BatBuoc { get; set; }
    public bool IsActive { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime NgayHieuLuc { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayHetHieuLuc { get; set; }
    public string? GhiChu { get; set; }
    public string? CreatedBy { get; set; }
    [GraphQLType(typeof(NonNullType<DateTimeType>))]
    public DateTime CreatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    [GraphQLType(typeof(DateTimeType))]
    public DateTime? UpdatedAt { get; set; }
}

