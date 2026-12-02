using System.ComponentModel.DataAnnotations;
using HrmsApi.Constants;

namespace HrmsApi.Dto.XepCa;

public sealed class PhanCongCaManualInput
{
    public long? Id { get; set; }
    public DateOnly NgayLamViec { get; set; }
    [Required, StringLength(XepCaConstants.EmployeeCodeLength)]
    public string MaNhanVien { get; set; } = string.Empty;
    [Required, StringLength(XepCaConstants.ShiftCodeLength)]
    public string MaCa { get; set; } = string.Empty;
    [StringLength(XepCaConstants.DepartmentCodeLength)] public string? MaBoPhan { get; set; }
    [StringLength(XepCaConstants.PositionCodeLength)] public string? MaChucVu { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
}

public sealed class PhanCongCaManualRowDto
{
    public int ViTri { get; set; }
    public long Id { get; set; }
    public DateTime NgayLamViec { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string MaCa { get; set; } = string.Empty;
    public string ThaoTac { get; set; } = string.Empty;
}

public sealed class PhanCongCaManualResultDto
{
    public int TongSo { get; set; }
    public int SoThemMoi { get; set; }
    public int SoCapNhat { get; set; }
    public List<PhanCongCaManualRowDto> DanhSach { get; set; } = [];
}
