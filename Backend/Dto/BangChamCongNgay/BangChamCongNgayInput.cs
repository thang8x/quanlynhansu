using HotChocolate;
using HotChocolate.Types;
using HrmsApi.Constants;
using DefaultValueAttribute = System.ComponentModel.DefaultValueAttribute;

namespace HrmsApi.Dto.BangChamCongNgay;

public sealed class BangChamCongNgayFilterInput
{
    public long? KyChamCongId { get; set; }
    public string? MaNhanVien { get; set; }
    public DateOnly? NgayChamCong { get; set; }
    public string? MaBoPhan { get; set; }

    [DefaultValue(PagingConstants.FirstPage)]
    public int PageIndex { get; set; } = PagingConstants.FirstPage;

    [DefaultValue(PagingConstants.DefaultPageSize)]
    public int PageSize { get; set; } = PagingConstants.DefaultPageSize;
}


public sealed class ChamCongNgayFilterInput
{
    public long? KyChamCongId { get; set; }
    public string? MaBoPhan { get; set; }
    public DateOnly? TuNgay { get; set; }
    public DateOnly? DenNgay { get; set; }
    public string? TrangThaiCong { get; set; }

    [DefaultValue(PagingConstants.FirstPage)]
    public int PageIndex { get; set; } = PagingConstants.FirstPage;

    [DefaultValue(PagingConstants.DefaultPageSize)]
    public int PageSize { get; set; } = PagingConstants.DefaultPageSize;
}

public sealed class BangChamCongNgayUpdateInput
{
    // An omitted timestamp keeps the current value. Explicit null clears it.
    [GraphQLType(typeof(LocalDateTimeType))]
    public Optional<DateTime?> NgayGioVaoThucTe { get; set; }

    [GraphQLType(typeof(LocalDateTimeType))]
    public Optional<DateTime?> NgayGioRaThucTe { get; set; }

    public int? SoPhutVaoTre { get; set; }
    public int? SoPhutVeSom { get; set; }
    public int? SoPhutLamViec { get; set; }
    public int? SoPhutTangCa { get; set; }
    public int? SoPhutQuaDem { get; set; }
}
