namespace HrmsApi.Dto.MayChamCong;

public sealed class MayChamCongDto
{
    public int MaThietBi { get; set; }
    public string TenThietBi { get; set; } = string.Empty;
    public string? DiaDiem { get; set; }
    public string LoaiThietBi { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime? LanDongBoCuoi { get; set; }
    public DateTime CreatedAt { get; set; }
}

[HotChocolate.GraphQLName("TaoMayChamCongInput")]
public class TaoMayChamCongDto
{
    public string TenThietBi { get; set; } = string.Empty;
    public string? DiaDiem { get; set; }
    public string LoaiThietBi { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

[HotChocolate.GraphQLName("CapNhatMayChamCongInput")]
public sealed class CapNhatMayChamCongDto : TaoMayChamCongDto
{
    public int MaThietBi { get; set; }
}

[HotChocolate.GraphQLName("DisableMayChamCongInput")]
public sealed class DisableMayChamCongDto
{
    public int MaThietBi { get; set; }
}
