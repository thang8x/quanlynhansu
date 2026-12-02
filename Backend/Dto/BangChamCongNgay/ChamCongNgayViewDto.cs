using HotChocolate;
using HotChocolate.Types;

namespace HrmsApi.Dto.BangChamCongNgay;

public sealed class ChamCongNgayViewDto
{
    public long Id { get; set; }
    public long KyChamCongId { get; set; }
    public int Thang { get; set; }
    public int Nam { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? TuNgay { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? DenNgay { get; set; }
    public string? TrangThai { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayChamCong { get; set; }
    public string? MaNhanVien { get; set; }
    public string? Ho { get; set; }
    public string? TenDem { get; set; }
    public string? Ten { get; set; }
    public string? GioiTinh { get; set; }
    public string? Email { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgaySinh { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public long? BangPhanCaId { get; set; }
    public bool? ToanCa { get; set; }
    public string? MaLoaiNghiPhep { get; set; }
    public string? MaCa { get; set; }
    public string? TenCa { get; set; }
    public string? KyHieuCa { get; set; }
    public string? LoaiHinhLamViec { get; set; }
    [GraphQLIgnore]
    public TimeSpan? GioBatDau { get; set; }
    [GraphQLIgnore]
    public TimeSpan? GioKetThuc { get; set; }
    public bool? TinhCaDem { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? NgayGioVaoThucTe { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? NgayGioRaThucTe { get; set; }
    public int? ChinhSuaCongLan { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? NgayCapNhatLaiCong { get; set; }
    public int? SoLanQuet { get; set; }
    public int? SoPhutTieuChuan { get; set; }
    public int? SoPhutLamViec { get; set; }
    public int? SoPhutVaoTre { get; set; }
    public int? SoPhutVeSom { get; set; }
    public int? SoPhutQuaDem { get; set; }
    public int NghiPhepHuongLuong { get; set; }
    public bool NgayLe { get; set; }
    public int? NgayCuoiTuan { get; set; }
    public int NghiPhepKhongLuong { get; set; }
    public int NghiPhepBu { get; set; }
    public bool Locked { get; set; }
    public string TrangThaiCong { get; set; } = string.Empty;

    [GraphQLName("gioBatDau")]
    public TimeOnly? GioBatDauLocal => GioBatDau is { } time ? TimeOnly.FromTimeSpan(time) : null;

    [GraphQLName("gioKetThuc")]
    public TimeOnly? GioKetThucLocal => GioKetThuc is { } time ? TimeOnly.FromTimeSpan(time) : null;
}

public sealed record ChamCongNgayViewPage(int PageIndex, int PageSize, long TotalRecords,
    IReadOnlyList<ChamCongNgayViewDto> Items)
{
    public long TotalPages => (long)Math.Ceiling(TotalRecords / (decimal)PageSize);
}
