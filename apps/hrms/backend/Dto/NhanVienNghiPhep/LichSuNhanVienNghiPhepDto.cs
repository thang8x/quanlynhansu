using HotChocolate.Types;

using HrmsApi.Constants;

namespace HrmsApi.Dto.NhanVienNghiPhep;

public sealed class LichSuNhanVienNghiPhepDto
{
    public long Id { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string? Ho { get; set; }
    public string? TenDem { get; set; }
    public string? Ten { get; set; }
    public string HoTen => string.Join(" ", new[] { Ho, TenDem, Ten }
        .Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => s!.Trim()));
    public DateTime NgaySinh { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public DateTime NgayDangKyLichNghi { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public decimal? SoNgayNghi { get; set; }
    public string? LyDoNghi { get; set; }
    public DateTime NgayDuyet { get; set; }
    public string? NguoiDuyetDon { get; set; }
    public string? TinhTrang { get; set; }
}

public sealed class LichSuNhanVienNghiPhepInput
{
    public int Thang { get; set; }
    public int Nam { get; set; }
    public string? MaBoPhan { get; set; }
    public string? MaNhanVien { get; set; }
    public string? TinhTrang { get; set; }
    [DefaultValue(PagingConstants.FirstPage)] public int PageIndex { get; set; } = PagingConstants.FirstPage;
    [DefaultValue(PagingConstants.DefaultPageSize)] public int PageSize { get; set; } = PagingConstants.DefaultPageSize;
}

public sealed class LichSuNhanVienNghiPhepPage
{
    public List<LichSuNhanVienNghiPhepDto> Items { get; set; } = [];
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public long TotalRecords { get; set; }
    public long TotalPages => PageSize > 0 ? (long)Math.Ceiling(TotalRecords / (decimal)PageSize) : 0;
}
