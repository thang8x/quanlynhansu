using HotChocolate.Types;

namespace HrmsApi.Dto.HopDongLaoDong;

public class HopDongDto
{
    public string Id { get; set; } = "";
    public string MaNhanVien { get; set; } = "";
    public string TenNhanVien { get; set; } = "";
    public string SoHopDongLaoDong { get; set; } = "";
    public string MaLoaiHopDong { get; set; } = "";
    public string? TenLoaiHopDong { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayKyHopDong { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayBatDau { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayKetThuc { get; set; }
    public decimal LuongCoBan { get; set; }
    public decimal? MucDongBHXH { get; set; }
    public decimal? LuongPhuCap { get; set; }
    public virtual List<HopDongPhuCapDto>? PhuCaps { get; set; }
    public decimal TongThuNhap { get; set; }
    public decimal LuongThuViec { get; set; }
    public DateTime? NgayDuyetHopDong { get; set; }
    public string? NguoiKyDuyet { get; set; }
    public string TrangThaiHopDong { get; set; } = "";
    public string TenTrangThaiHopDong => TrangThaiHopDong.Trim() switch
    {
        "DRAFT" => "Nháp",
        "PENDING" => "Chờ ký",
        "SIGNED" => "Ký",
        "ACTIVE" => "Hiệu lực",
        "EXP" => "Hết hạn",
        "UNACTIVE" => "Hết hiệu lực",
        _ => "Không xác định"
    };
    public string? GhiChu { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    public int? SoNgayConLai { get; set; }
}
public class HopDongDetailDto : HopDongDto
{
    [System.Diagnostics.CodeAnalysis.AllowNull]
    public override List<HopDongPhuCapDto> PhuCaps
    {
        get => base.PhuCaps ??= [];
        set => base.PhuCaps = value;
    }
}
public class HopDongPhuCapDto
{
    public string MaHopDong { get; set; } = "";
    public string MaPhuCap { get; set; } = "";
    public string? TenPhuCap { get; set; }
    public decimal SoTien { get; set; }
    public decimal? TyLe { get; set; }
    public int? MucTinh { get; set; }
    public string? GhiChu { get; set; }
    public bool IsActive { get; set; }
}
public class HopDongPage
{
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public int TotalRecords { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalRecords / (double)PageSize);
    public List<HopDongDto> Items { get; set; } = [];
}
public class HopDongExpiryResult
{
    public int TotalRecords => Items.Count;
    public List<HopDongDto> Items { get; set; } = [];
}
public sealed record HopDongExpiryMutationResponse
{
    public bool Success { get; init; }
    public string? Message { get; init; }
    public int UpdatedCount { get; init; }
}
public class HopDongMutationResponse
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public HopDongDto? Data { get; set; }
}
public class CreateHopDongThuViecResponse
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public CreateHopDongThuViecResult? Data { get; set; }
}
public class CreateHopDongThuViecResult
{
    public string MaNhanVien { get; set; } = "";
    public string MaBoPhan { get; set; } = "";
    public string MaHopDong { get; set; } = "";
    public string SoHopDongLaoDong { get; set; } = "";
    public string TrangThaiHopDong { get; set; } = "DRAFT";
}

