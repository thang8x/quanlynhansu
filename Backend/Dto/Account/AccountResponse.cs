namespace HrmsApi.Dto.Account;

public class AccountResponse
{
    public String UserName { get; set; }
    public String MaNhanVien { get; set; }
    public DateTime LoginDateTime { get; set; }
    public Int32 RoleId { get; set; }
    public String AccessToken { get; set; }
    public String RefeshToken { get; set; }
    public String MaBoPhan { get; set; }
    public String TenBoPhan { get; set; }
}
