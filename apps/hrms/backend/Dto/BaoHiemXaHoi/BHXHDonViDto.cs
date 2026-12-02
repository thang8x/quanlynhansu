using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.BaoHiemXaHoi;

public sealed class BHXHDonViInput
{
    public string MaDonVi { get; init; } = string.Empty;
    public string? MaCoQuanBHXH { get; init; }
    public string? MaDinhDanhLienThong { get; init; }
    [Required, MaxLength(200)]
    public string TenDonVi { get; init; } = string.Empty;
    public string CapDonVi { get; init; } = string.Empty;
    public long? IdDonViCha { get; init; }
    [MaxLength(100)]
    public string? TenTinhThanh { get; init; }
    [MaxLength(300)]
    public string? DiaChi { get; init; }
    public string? DienThoai { get; init; }
    public string? Email { get; init; }
    public DateOnly? NgayHieuLuc { get; init; }
    public DateOnly? NgayHetHieuLuc { get; init; }
    public string? TrangThai { get; init; }
    [MaxLength(500)]
    public string? NguonDuLieu { get; init; }
    public DateTime? NgayDongBo { get; init; }
}

public sealed class BHXHDonViDto
{
    public long Id { get; set; }
    public string MaDonVi { get; set; } = string.Empty;
    public string? MaCoQuanBHXH { get; set; }
    public string? MaDinhDanhLienThong { get; set; }
    public string TenDonVi { get; set; } = string.Empty;
    public string CapDonVi { get; set; } = string.Empty;
    public long? IdDonViCha { get; set; }
    public string? TenTinhThanh { get; set; }
    public string? DiaChi { get; set; }
    public string? DienThoai { get; set; }
    public string? Email { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayHieuLuc { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayHetHieuLuc { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? NguonDuLieu { get; set; }
    public DateTime? NgayDongBo { get; set; }
    public DateTime NgayTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
}

public sealed record BHXHDonViPage(int PageIndex, int PageSize, long TotalRecords, IReadOnlyList<BHXHDonViDto> Items)
{
    public long TotalPages => PageSize > 0 ? (long)Math.Ceiling(TotalRecords / (decimal)PageSize) : 0;
}
