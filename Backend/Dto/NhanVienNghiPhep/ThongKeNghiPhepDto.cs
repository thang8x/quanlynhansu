using HotChocolate.Types;

namespace HrmsApi.Dto.NhanVienNghiPhep;

public enum NghiPhepTimeMode
{
    Ngay,
    KhoangThoiGian,
    Tuan,
    Thang,
    Nam
}

public sealed class ThongKeNghiPhepInput
{
    public NghiPhepTimeMode? Mode { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? Ngay { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? TuNgay { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? DenNgay { get; set; }
    public int? Thang { get; set; }
    public int? Nam { get; set; }
}

public sealed class ThongKeNghiPhepCuaNhanVienDto
{
    public string MaNhanVien { get; set; } = "";
    public NghiPhepTimeMode Mode { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime TuNgay { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime DenNgay { get; set; }
    public long DonDuocTao { get; set; }
    public long DonDuocDuyet { get; set; }
    public long DonHuy { get; set; }
}
