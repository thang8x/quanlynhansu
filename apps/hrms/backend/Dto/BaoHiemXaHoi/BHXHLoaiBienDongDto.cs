using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.BaoHiemXaHoi;

public sealed class BHXHLoaiBienDongInput
{
    [Required, MaxLength(150)]
    public string TenLoaiBienDong { get; set; } = string.Empty;
    public string NhomBienDong { get; set; } = string.Empty;
    [MaxLength(500)]
    public string? MoTa { get; set; }
    public short HuongBienDong { get; set; }
    public bool YeuCauMucLuongCu { get; set; }
    public bool YeuCauMucLuongMoi { get; set; }
    public bool YeuCauNgayApDung { get; set; }
    public bool YeuCauPheDuyet { get; set; }
    public bool ChoPhepTuDong { get; set; }
    public int ThuTu { get; set; }
    public bool TrangThai { get; set; }
}

public sealed class BHXHLoaiBienDongDto
{
    public string MaLoaiBienDong { get; set; } = string.Empty;
    public string TenLoaiBienDong { get; set; } = string.Empty;
    public string NhomBienDong { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public short HuongBienDong { get; set; }
    public bool YeuCauMucLuongCu { get; set; }
    public bool YeuCauMucLuongMoi { get; set; }
    public bool YeuCauNgayApDung { get; set; }
    public bool YeuCauPheDuyet { get; set; }
    public bool ChoPhepTuDong { get; set; }
    public int ThuTu { get; set; }
    public bool TrangThai { get; set; }
    public DateTime NgayTao { get; set; }
    public string? NguoiTao { get; set; }
    public DateTime? NgayCapNhat { get; set; }
    public string? NguoiCapNhat { get; set; }
}

public sealed class BHXHLoaiBienDongPage
{
    public List<BHXHLoaiBienDongDto> Items { get; set; } = [];
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
    public long TotalRecords { get; set; }
    public long TotalPages => PageSize > 0 ? (long)Math.Ceiling(TotalRecords / (decimal)PageSize) : 0;
}
