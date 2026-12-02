using HotChocolate.Types;
namespace HrmsApi.Dto.HopDongLaoDong;

public class NhanVienHopDongDto
{
    public string MaNhanVien { get; set; } = "";
    public string TenNhanVien { get; set; } = "";
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public int SoLuongHopDong { get; set; }
    public int SoHopDongHieuLuc { get; set; }
    public bool CoNhieuHopDongHieuLuc => SoHopDongHieuLuc > 1;
    public string? HopDongHienTaiId { get; set; }
    public string? SoHopDongHienTai { get; set; }
    public string? TenLoaiHopDongHienTai { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayBatDau { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayKetThuc { get; set; }
    public string? TrangThaiHopDong { get; set; }
}
public class NhanVienHopDongPage
{
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public int TotalRecords { get; set; }
    public int TotalPages => PageSize > 0 ? (int)Math.Ceiling(TotalRecords / (double)PageSize) : 0;
    public List<NhanVienHopDongDto> Items { get; set; } = [];
}
public class HopDongDistribution
{
    public string Ma { get; set; } = "";
    public string Ten { get; set; } = "";
    public int SoLuong { get; set; }
    public int DangHieuLuc { get; set; }
    public int ChoKy { get; set; }
}
public class HopDongStatistics
{
    public int ChoKy { get; set; }
    public int NhanVienNhieuHopDongHieuLuc { get; set; }
    public List<HopDongDistribution> TheoLoaiHopDong { get; set; } = [];
    public List<HopDongDistribution> TheoBoPhan { get; set; } = [];
    public int TongNhanVien { get; set; }
    public int TongHopDong { get; set; }
    public int DangHieuLuc { get; set; }
    public int SapHetHan { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayThongKe { get; set; }
}
