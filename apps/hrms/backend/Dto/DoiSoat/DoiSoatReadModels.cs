using HotChocolate.Types;
using HrmsApi.Constants;
using DefaultValueAttribute = System.ComponentModel.DefaultValueAttribute;

namespace HrmsApi.Dto.DoiSoat;

public class DoiSoatPageInput
{
    [DefaultValue(PagingConstants.FirstPage)]
    public int PageIndex { get; set; } = PagingConstants.FirstPage;
    [DefaultValue(PagingConstants.DefaultPageSize)]
    public int PageSize { get; set; } = PagingConstants.DefaultPageSize;
}

public sealed class DoiSoatRunFilter : DoiSoatPageInput
{
    public long? KyChamCongId { get; set; }
    public string? MaBoPhan { get; set; }
    public string? PhamVi { get; set; }
    public string? TrangThai { get; set; }
    public bool? DaChot { get; set; }
}

public sealed class DoiSoatIssueFilter : DoiSoatPageInput
{
    public string? MaNhanVien { get; set; }
    public string? MaBoPhan { get; set; }
    public DateOnly? TuNgay { get; set; }
    public DateOnly? DenNgay { get; set; }
    public string? MaQuyTac { get; set; }
    public string? TrangThai { get; set; }
    public string? MucDo { get; set; }
    public bool OnlyBlocking { get; set; }
}

public sealed record DoiSoatPage<T>(int PageIndex, int PageSize, long TotalRecords, IReadOnlyList<T> Items)
{
    public long TotalPages => (long)Math.Ceiling(TotalRecords / (decimal)PageSize);
}

public sealed class DoiSoatRuleDto
{
    public int Id { get; set; }
    public string MaQuyTac { get; set; } = string.Empty;
    public string TenQuyTac { get; set; } = string.Empty;
    public string NhomQuyTac { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public string MucDo { get; set; } = string.Empty;
    public bool ChanChotCong { get; set; }
    public bool TuDongXuLy { get; set; }
    public int ThuTuKiemTra { get; set; }
    public bool KichHoat { get; set; }
}

public sealed class DoiSoatRunDto
{
    public long Id { get; set; }
    public long KyChamCongId { get; set; }
    public string? MaBoPhan { get; set; }
    public string PhamVi { get; set; } = string.Empty;
    public int LanChay { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public long DataVersion { get; set; }
    public int TongNhanVien { get; set; }
    public int TongBatThuong { get; set; }
    // Legacy writers store datetime2 without an offset and do not share a time convention.
    [GraphQLType(typeof(NonNullType<LocalDateTimeType>))] public DateTime BatDauLuc { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? KetThucLuc { get; set; }
    public string? NguoiChay { get; set; }
    public bool DaChot { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? ChotLuc { get; set; }
    public string? NguoiChot { get; set; }
    public string? GhiChuChot { get; set; }
}

public sealed record DoiSoatRunDetail(DoiSoatRunDto LanChay, IReadOnlyList<DoiSoatIssueCount> TongHop);

public sealed class DoiSoatIssueCount
{
    public string MaQuyTacId { get; set; } = string.Empty;
    public string TrangThai { get; set; } = string.Empty;
    public long SoLuong { get; set; }
}

public sealed class DoiSoatIssueDto
{
    public long Id { get; set; }
    public long DoiSoatCongId { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string? MaBoPhan { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayCong { get; set; }
    public long? PhanCongCaId { get; set; }
    public string MaQuyTacId { get; set; } = string.Empty;
    public string MucDo { get; set; } = string.Empty;
    public string TrangThai { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public string? GiaTriDuKien { get; set; }
    public string? GiaTriThucTe { get; set; }
    [GraphQLIgnore] public byte[] RowVer { get; set; } = [];
    [GraphQLName("rowVer")] public string RowVersion => Convert.ToBase64String(RowVer);
}

public sealed class DoiSoatExceptionDto
{
    public long MaNgoaiLe { get; set; }
    public long MaChiTiet { get; set; }
    public string? MaQuyTac { get; set; }
    public string MaLoaiNgoaiLe { get; set; } = string.Empty;
    public string MucDo { get; set; } = string.Empty;
    public decimal? GiaTriPhatHien { get; set; }
    public string? NoiDung { get; set; }
    public string TrangThaiXuLy { get; set; } = string.Empty;
    public string? HuongXuLy { get; set; }
    public string? LyDoXuLy { get; set; }
    public string? NguoiXuLy { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? NgayXuLy { get; set; }
    public bool ChanChotCong { get; set; }
    [GraphQLIgnore] public byte[] RowVer { get; set; } = [];
    [GraphQLName("rowVer")] public string RowVersion => Convert.ToBase64String(RowVer);
}

public sealed class DoiSoatAuditDto
{
    public long MaLichSu { get; set; }
    public long MaKy { get; set; }
    public long? MaChiTiet { get; set; }
    public long? MaNgoaiLe { get; set; }
    public string? MaNhanVien { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayCong { get; set; }
    public string HanhDong { get; set; } = string.Empty;
    public string? LyDo { get; set; }
    public string? GhiChu { get; set; }
    public string NguoiThucHien { get; set; } = string.Empty;
    [GraphQLType(typeof(NonNullType<LocalDateTimeType>))] public DateTime ThoiGian { get; set; }
    public string NguonThaoTac { get; set; } = string.Empty;
    public Guid? CorrelationId { get; set; }
}
