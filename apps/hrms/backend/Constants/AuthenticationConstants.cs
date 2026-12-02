namespace HrmsApi.Constants;

public static class AuthenticationConstants
{
    public const string EmployeeClaim = "MaNhanVien";
    public const string DepartmentClaim = "MaBoPhan";
    public const string RoleIdClaim = "RoleId";
    public const string PermissionClaim = "permission";
    public const int RefreshTokenLifetimeDays = 7;
    public const int RefreshTokenBytes = 64;
    public const string DefaultAccessTokenExpiryMinutes = "30";
}
