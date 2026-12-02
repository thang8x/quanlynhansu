using HotChocolate.Types;

using HrmsApi.Constants;

namespace HrmsApi.Dto.DiMuonVeSom;

public class DiMuonVeSomFilter
{
    public int Thang { get; set; }
    public int Nam { get; set; }
    public string? Ten { get; set; }
    public string? MaBoPhan { get; set; }
}

public sealed class DiMuonVeSomInput : DiMuonVeSomFilter
{
    [DefaultValue(PagingConstants.FirstPage)] public int PageIndex { get; set; } = PagingConstants.FirstPage;
    [DefaultValue(PagingConstants.DefaultPageSize)] public int PageSize { get; set; } = PagingConstants.DefaultPageSize;
}

public sealed class DiMuonVeSomDto
{
    public int? Thang { get; set; }
    public int? Nam { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string HoVaTen { get; set; } = "";
    [GraphQLType(typeof(DateType))] public DateTime? NgaySinh { get; set; }
    public string GioiTinh { get; set; } = "";
    public string MaBoPhan { get; set; } = "";
    public string TenBoPhan { get; set; } = "";
    public string? MaCa { get; set; }
    public string? TenCa { get; set; }
    public string? GioBatDau { get; set; }
    public string? GioKetThuc { get; set; }
    public bool? TinhCaDem { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayChamCong { get; set; }
    public string GioVao { get; set; } = "";
    public string GioRa { get; set; } = "";
    public int DiTre { get; set; }
    public int VeSom { get; set; }
    public string? TinhTrang { get; set; }
}

public sealed class DiMuonVeSomPage
{
    public List<DiMuonVeSomDto> Items { get; set; } = [];
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public long TotalRecords { get; set; }
    public long TotalPages => PageSize > 0 ? (long)Math.Ceiling(TotalRecords / (decimal)PageSize) : 0;
}
