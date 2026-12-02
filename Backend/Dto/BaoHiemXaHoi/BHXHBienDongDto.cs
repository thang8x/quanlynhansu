using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.BaoHiemXaHoi;

public sealed class BHXHBienDongInput
{
    public string MaNV { get; init; } = string.Empty;
    public string ThangNam { get; init; } = string.Empty;
    [Required, MaxLength(50)]
    public string LoaiBienDong { get; init; } = string.Empty;
    public decimal? MucLuongDongCu { get; init; }
    public decimal? MucLuongDongMoi { get; init; }
    public DateOnly NgayApDung { get; init; }
    [MaxLength(255)]
    public string? GhiChu { get; init; }
    public long? MaDonViBHXH { get; init; }
    public string? MaLoaiBienDong { get; init; }
    public string? MaSoBHXH { get; init; }
    public DateOnly TuThang { get; init; }
    public DateOnly? DenThang { get; init; }
    public DateOnly? NgayPhatSinh { get; init; }
    public DateOnly? NgayKeKhai { get; init; }
    [MaxLength(500)]
    public string? LyDoBienDong { get; init; }
    [MaxLength(50)]
    public string? MaQuyetDinh { get; init; }
    public decimal? LuongChucDanh { get; init; }
    public decimal? PhuCapTinhDong { get; init; }
    public decimal? KhoanBoSungTinhDong { get; init; }
    public string TrangThai { get; init; } = string.Empty;
    public string? NguonPhatSinh { get; init; }
    [MaxLength(100)]
    public string? MaThamChieuNguon { get; init; }
}

public sealed class BHXHBienDongDto
{
    public long MaBienDong { get; set; }
    public string MaNV { get; set; } = string.Empty;

    // Populated by the list query from the employee's current record.
    public string? HoTen { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgaySinh { get; set; }
    public string? Email { get; set; }
    public string? SoDienThoai { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayTuyenDung { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }

    public string ThangNam { get; set; } = string.Empty;
    public string LoaiBienDong { get; set; } = string.Empty;
    public decimal? MucLuongDongCu { get; set; }
    public decimal? MucLuongDongMoi { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime NgayApDung { get; set; }
    public string? GhiChu { get; set; }
    public long? MaDonViBHXH { get; set; }
    public string? MaLoaiBienDong { get; set; }
    public string? MaSoBHXH { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))]
    public DateTime TuThang { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? DenThang { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayPhatSinh { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayKeKhai { get; set; }
    public string? LyDoBienDong { get; set; }
    public string? MaQuyetDinh { get; set; }
    public decimal? LuongChucDanh { get; set; }
    public decimal? PhuCapTinhDong { get; set; }
    public decimal? KhoanBoSungTinhDong { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? NguonPhatSinh { get; set; }
    public string? MaThamChieuNguon { get; set; }
    public DateTime NgayTao { get; set; }
    public string? NguoiTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public string? NguoiCapNhat { get; set; }
}

public sealed record BHXHBienDongPage(int PageIndex, int PageSize, long TotalRecords, IReadOnlyList<BHXHBienDongDto> Items)
{
    public long TotalPages => PageSize > 0 ? (long)Math.Ceiling(TotalRecords / (decimal)PageSize) : 0;
}
