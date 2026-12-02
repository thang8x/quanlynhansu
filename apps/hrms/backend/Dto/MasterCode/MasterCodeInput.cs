namespace HrmsApi.Dto.MasterCode;

// Khi sửa, MaKey là khóa tra cứu và chỉ TenGiaTri được thay đổi.
public class MasterCodeInput
{
    public string MaKey { get; set; } = string.Empty;
    public string TenGiaTri { get; set; } = string.Empty;
}
