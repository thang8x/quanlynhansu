namespace HrmsApi.Dto.DanhMucPhuCap;

public class DanhMucPhuCapInput
{
    public string MaPhuCap { get; set; } = string.Empty;
    public string TenPhuCap { get; set; } = string.Empty;
    public string LoaiTinh { get; set; } = string.Empty;
    public int DonViThoiGian { get; set; }
}
