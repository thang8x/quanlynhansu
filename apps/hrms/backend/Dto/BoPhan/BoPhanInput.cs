namespace HrmsApi.Dto.BoPhan;

public class BoPhanInput
{
    public string MaBoPhan { get; set; } = string.Empty;
    public string TenBoPhan { get; set; } = string.Empty;
    public string? TruongBoPhan { get; set; }
}
