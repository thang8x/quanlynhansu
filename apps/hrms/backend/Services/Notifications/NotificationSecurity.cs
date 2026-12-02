using System.Net.Mail;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;

namespace HrmsApi.Services.Notifications;

public static class NotificationSecurity
{
    public static bool Can(System.Security.Claims.ClaimsPrincipal user,string permission)=>user.Identity?.IsAuthenticated==true
        && (user.IsInRole(PermissionConstants.POLICY_ADMIN)||user.HasClaim(AuthenticationConstants.PermissionClaim,permission)
        ||(permission==NotificationConstants.View&&(user.IsInRole(PermissionConstants.POLICY_HOD)||user.IsInRole(PermissionConstants.POLICY_STAFF)))
        ||(user.IsInRole(PermissionConstants.POLICY_HR_STAFF)&&permission is NotificationConstants.View or NotificationConstants.Send or NotificationConstants.Retry));
    public static void Permission(ClaimsPrincipal user,string permission)
    {if(!Can(user,permission))throw new BusinessException(NotificationConstants.Forbidden);}
    public static bool IsGlobal(ClaimsPrincipal user) => user.IsInRole(PermissionConstants.POLICY_ADMIN)
        || user.IsInRole(PermissionConstants.POLICY_HR_STAFF) || user.HasClaim(AuthenticationConstants.PermissionClaim,NotificationConstants.Global);
    public static NotificationScope Scope(ClaimsPrincipal user)
    {
        if(user.Identity?.IsAuthenticated!=true) throw new BusinessException(NotificationConstants.Forbidden);
        if(IsGlobal(user)) return new(true);
        if(user.IsInRole(PermissionConstants.POLICY_HOD))
        {
            var department=user.FindFirstValue(AuthenticationConstants.DepartmentClaim)?.Trim();
            if(string.IsNullOrEmpty(department))throw new BusinessException(NotificationConstants.Forbidden);
            return new(false,Department:department);
        }
        var employee=user.FindFirstValue(AuthenticationConstants.EmployeeClaim)?.Trim();
        if(string.IsNullOrEmpty(employee))throw new BusinessException(NotificationConstants.Forbidden);
        return new(false,Employee:employee);
    }
    public static string Actor(ClaimsPrincipal user)
    {
        var actor=user.FindFirstValue(ClaimTypes.NameIdentifier)??user.FindFirstValue("sub");
        if(user.Identity?.IsAuthenticated!=true||string.IsNullOrWhiteSpace(actor)||actor.Length>100)throw new BusinessException(NotificationConstants.Forbidden);
        return actor;
    }
    public static bool Mailbox(string? value) => value is {Length:>0 and <=320} && !value.Contains('\r') && !value.Contains('\n')
        && MailAddress.TryCreate(value,out var parsed) && parsed.Address.Equals(value,StringComparison.OrdinalIgnoreCase);
    public static string Idempotency(string publicationId,string version,string employee,string channel="EMAIL") =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(System.Text.Json.JsonSerializer.Serialize(new[]{"LICH_CONG",publicationId,version,employee,channel}))));
    public static int Backoff(int attempt) => (int)Math.Min(86400,30*Math.Pow(2,Math.Clamp(attempt-1,0,12))+RandomNumberGenerator.GetInt32(0,30));
    public static void RuntimeOptions(NotificationEmailOptions o)
    {
        if(o.AllowedLinkHosts is null || o.AllowedTestRecipients is null || o.TimeoutSeconds is <5 or >300 || o.LockSeconds<o.TimeoutSeconds+30 || o.LockSeconds>3600 || o.WorkerPollSeconds is <1 or >300)
            throw new BusinessException(NotificationConstants.Unavailable);
    }
}
