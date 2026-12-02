using HotChocolate.Types;

namespace HrmsApi.Dto.Overtime;

public sealed class OvertimeDraftInput
{
    public long KyChamCongId { get; init; }
    public long PhanCongCaId { get; init; }
    public DateOnly NgayLamViec { get; init; }
    public string? MaNhanVien { get; init; }
    [GraphQLType(typeof(NonNullType<LocalDateTimeType>))]
    public DateTime TuNgay { get; init; }
    [GraphQLType(typeof(NonNullType<LocalDateTimeType>))]
    public DateTime DenNgay { get; init; }
    public string? LyDoTangCa { get; init; }
    public Guid RequestKey { get; init; }
}

public sealed class OvertimeFilterInput
{
    public string? MaNhanVien { get; init; }
    public string? MaBoPhan { get; init; }
    public string? LoaiTangCa { get; init; }
    public string? TrangThai { get; init; }
    public DateOnly? TuNgay { get; init; }
    public DateOnly? DenNgay { get; init; }
}

public sealed class OvertimeSourceInput
{
    public long? ChamCongNgayId { get; init; }
    public long? KyChamCongId { get; init; }
    public string? MaNhanVien { get; init; }
    public DateOnly? NgayChamCong { get; init; }
}

public sealed class OvertimeDto
{
    public long Id { get; set; }
    public long? KyChamCongId { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime NgayDangKyTangCa { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string LoaiTangCa { get; set; } = string.Empty;
    public string CaLamViecChinh { get; set; } = string.Empty;
    public long PhanCongCaId { get; set; }
    public long? ChamCongNgayId { get; set; }
    public string? LyDoTangCa { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? TuNgay { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? DenNgay { get; set; }
    public bool? QuaDem { get; set; }
    public bool? NgayLe { get; set; }
    public decimal? TyLeLuong { get; set; }
    public int? SoPhutThucTe { get; set; }
    public int? SoPhutDuyet { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? NgayDuyet { get; set; }
    public string? TruongBoPhan { get; set; }
    public string? RequestedByHod { get; set; }
    public int Version { get; set; }
}

public sealed record OvertimePage(int PageIndex, int PageSize, bool HasNextPage, IReadOnlyList<OvertimeDto> Items);

public sealed class OvertimeSourceDto
{
    public long ChamCongNgayId { get; set; }
    public long KyChamCongId { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime NgayChamCong { get; set; }
    public long? PhanCongCaId { get; set; }
    public string? MaCa { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? ThoiGianBatDauCa { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? ThoiGianKetThucCa { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? GioVaoThucTe { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? GioRaThucTe { get; set; }
    public int SoLuotQuet { get; set; }
    public string TrangThaiChamCong { get; set; } = string.Empty;
    public int SoPhutTangCa { get; set; }
    public int SoPhutTangCaDuyet { get; set; }
    public string MaKetQua { get; set; } = string.Empty;
}
