using HotChocolate.Types;

namespace HrmsApi.Dto.TinhChamCong;

// Keep accepting the old input fields so the service can reject unsupported scopes safely.
public abstract class TinhChamCongOptionsInput
{
    [DefaultValue(false)] public bool PreviewOnly { get; set; }
    [DefaultValue(0)] public int SoPhutChoPhepTruoc { get; set; }
    [DefaultValue(0)] public int SoPhutChoPhepSau { get; set; }
    [DefaultValue(false)] public bool Debug { get; set; }
}

public sealed class TinhChamCongNgayInput : TinhChamCongOptionsInput
{
    public long KyChamCongId { get; set; }
    public string? MaNhanVien { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime NgayChamCong { get; set; }
}

public sealed class TinhChamCongHangLoatInput : TinhChamCongOptionsInput
{
    public long KyChamCongId { get; set; }
    public string? MaBoPhan { get; set; }
}

public sealed class ChamCongThangInput
{
    public long? KyChamCongId { get; set; }
    public string? MaNhanVien { get; set; }
    public string? GiaTriDaDuyet { get; set; }
    [DefaultValue(0)] public int Thang { get; set; }
    [DefaultValue(0)] public int Nam { get; set; }
}
