namespace HrmsApi.Dto.XepCa;

public sealed class YeuCauDoiCaDto
{
    public List<SwapScheduleRow>? TruocDoi { get; set; }
    public List<SwapScheduleRow>? SauDoi { get; set; }
    public long Id { get; set; }
    public DateTime NgayLamViec { get; set; }
    public DateTime NgayLamViecCu { get; set; }
    public string MaNhanVienYeuCau { get; set; } = string.Empty;
    public string MaNhanVienDoi { get; set; } = string.Empty;
    public string MaCaCu { get; set; } = string.Empty;
    public string MaCaMoi { get; set; } = string.Empty;
    public string? LyDo { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? NguoiDuyet { get; set; }
    public DateTime? NgayDuyet { get; set; }
}

