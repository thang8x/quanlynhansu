using System.ComponentModel.DataAnnotations;
using HotChocolate.Types;

namespace HrmsApi.Dto.CauHinhPhuCapChucVu;

public class ApplyHopDongPhuCapInput
{
    [StringLength(2)]
    public string? MaBoPhan { get; set; }

    [Required, StringLength(4)]
    public string MaChucVu { get; set; } = "";

    [GraphQLType(typeof(DateType))]
    public DateTime? NgayApDung { get; set; }
}
