using HotChocolate;
using HotChocolate.Types;

namespace HrmsApi.Dto.BangChamCongNgay;

// Keep SQL NULL distinct from zero/false when a shift or metric has not been calculated.
public sealed class BangChamCongNgayDto
{
    public long Id { get; set; }
    public long KyChamCongId { get; set; }

    // The summary can contain rows without a date, employee or linked assignment.
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayChamCong { get; set; }

    public long? BangPhanCaId { get; set; }
    public string? MaNhanVien { get; set; }
    public string? MaBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? MaCa { get; set; }
    public string? LoaiCa { get; set; }

    [GraphQLIgnore]
    public TimeSpan? GioBatDauCa { get; set; }

    [GraphQLIgnore]
    public TimeSpan? GioKetThucCa { get; set; }

    [GraphQLName("gioBatDauCa")]
    public TimeOnly? GioBatDauCaLocal => GioBatDauCa is { } time ? TimeOnly.FromTimeSpan(time) : null;

    [GraphQLName("gioKetThucCa")]
    public TimeOnly? GioKetThucCaLocal => GioKetThucCa is { } time ? TimeOnly.FromTimeSpan(time) : null;

    public bool? QuaDem { get; set; }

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
    public int? SoPhutTangCa { get; set; }
    public int? SoPhutQuaDem { get; set; }

    // Expose tinyint counters as GraphQL Int.
    public int NghiPhepHuongLuong { get; set; }
    public bool NgayLe { get; set; }
    public int? NgayCuoiTuan { get; set; }
    public int NghiPhepKhongLuong { get; set; }
    public int NghiPhepBu { get; set; }
    public bool Locked { get; set; }
    public string TrangThaiCong { get; set; } = string.Empty;
    public string? CreatedBy { get; set; }

    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? CreatedAt { get; set; }

    public string? UpdatedBy { get; set; }

    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? UpdatedAt { get; set; }
}

public sealed record BangChamCongNgayPage(int PageIndex, int PageSize, long TotalRecords,
    IReadOnlyList<BangChamCongNgayDto> Items)
{
    public long TotalPages => (long)Math.Ceiling(TotalRecords / (decimal)PageSize);
}
