namespace HrmsApi.Dto.BaoHiemXaHoi;

public sealed class BHXHCauHinhTyLeInput
{
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime TuNgay { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? DenNgay { get; set; }
    public decimal TyLeDNBHXH { get; set; }
    public decimal TyLeDNBHYT { get; set; }
    public decimal TyLeDNBHTN { get; set; }
    public decimal TyLeNLDBHXH { get; set; }
    public decimal TyLeNLDBHYT { get; set; }
    public decimal TyLeNLDBHTN { get; set; }
    public string? GhiChu { get; set; }
    [DefaultValue(true)] public bool ApDung { get; set; } = true;
}

public sealed class BHXHCauHinhTyLeDto
{
    public int MaCauHinh { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime TuNgay { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? DenNgay { get; set; }
    public decimal TyLeDNBHXH { get; set; }
    public decimal TyLeDNBHYT { get; set; }
    public decimal TyLeDNBHTN { get; set; }
    public decimal TyLeNLDBHXH { get; set; }
    public decimal TyLeNLDBHYT { get; set; }
    public decimal TyLeNLDBHTN { get; set; }
    public string? GhiChu { get; set; }
    public bool ApDung { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? CreatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public sealed class BHXHCauHinhTyLePage
{
    public List<BHXHCauHinhTyLeDto> Items { get; set; } = [];
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public long TotalRecords { get; set; }
    public long TotalPages => PageSize > 0 ? (long)Math.Ceiling(TotalRecords / (decimal)PageSize) : 0;
}
