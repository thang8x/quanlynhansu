using System.Text.RegularExpressions;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;
using HrmsApi.Repositories.Notifications;
using Microsoft.Extensions.Options;

namespace HrmsApi.Services.Notifications;

public sealed class NotificationService(INotificationRepository repository,IHttpContextAccessor context,
    IOptionsMonitor<NotificationEmailOptions> options,NotificationTemplateRenderer renderer)
{
    private System.Security.Claims.ClaimsPrincipal User=>context.HttpContext?.User??throw new BusinessException(NotificationConstants.Forbidden);
    private async Task Require(string permission,CancellationToken ct)
    {
        NotificationSecurity.Permission(User,permission);
        if(!await repository.ReadyAsync(ct))throw new BusinessException(NotificationConstants.Unavailable);
    }
    private static void Validate(object input)
    {if(!ServiceValidation.Annotations(input))throw new BusinessException(NotificationConstants.Validation);}
    private async Task Access(long? id,long? batch,CancellationToken ct)
    {
        if(id is <=0||batch is <=0||!await repository.AccessAsync(id,batch,NotificationSecurity.Scope(User),ct))throw new BusinessException(NotificationConstants.NotFound);
    }
    public async Task<NotificationPage> ListAsync(NotificationFilter filter,CancellationToken ct)
    {
        Validate(filter);await Require(NotificationConstants.View,ct);
        if(filter.TrangThai is not null&&!NotificationConstants.States.Contains(filter.TrangThai,StringComparer.Ordinal))throw new BusinessException(NotificationConstants.Validation);
        var scope=NotificationSecurity.Scope(User);
        if(scope.Employee is not null && filter.MaNhanVien is not null&&scope.Employee!=filter.MaNhanVien)throw new BusinessException(NotificationConstants.Forbidden);
        return await repository.ListAsync(filter,scope,ct);
    }
    public async Task<List<NotificationHistory>> HistoryAsync(long id,int page,int pageSize,CancellationToken ct)
    {
        if(page<1||pageSize is <1 or >200)throw new BusinessException(NotificationConstants.Validation);
        await Require(NotificationConstants.View,ct);await Access(id,null,ct);return await repository.HistoryAsync(id,page,pageSize,ct);
    }
    public async Task<BatchStatistics> StatisticsAsync(long id,CancellationToken ct)
    {
        await Require(NotificationConstants.View,ct);
        // A batch aggregates multiple employees: personal scope cannot inspect its totals.
        if(NotificationSecurity.Scope(User).Employee is not null)throw new BusinessException(NotificationConstants.Forbidden);
        await Access(null,id,ct);return await repository.StatisticsAsync(id,ct)??throw new BusinessException(NotificationConstants.NotFound);
    }
    public async Task<object> RetryAsync(long id,ReasonInput input,CancellationToken ct)
    {
        Validate(input);await Require(NotificationConstants.Retry,ct);await Access(id,null,ct);
        await repository.RetryAsync(id,NotificationSecurity.Actor(User),input.Reason.Trim(),ct);return new {OutboxId=id,TrangThai="PENDING"};
    }
    public async Task<object> CancelAsync(long id,ReasonInput input,CancellationToken ct)
    {
        Validate(input);await Require(NotificationConstants.Send,ct);await Access(id,null,ct);
        await repository.CancelAsync(id,NotificationSecurity.Actor(User),input.Reason.Trim(),ct);return new {OutboxId=id,TrangThai="CANCELLED"};
    }
    public async Task<object> ResolveAsync(long id,ResolveInput input,CancellationToken ct)
    {
        Validate(input);await Require(NotificationConstants.Config,ct);await Access(id,null,ct);
        await repository.ResolveAsync(id,NotificationSecurity.Actor(User),input,ct);return new {OutboxId=id,TrangThai=input.Resolution};
    }
    public async Task<object> ConfigAsync(CancellationToken ct)
    {await Require(NotificationConstants.Config,ct);return new {GlobalEnabled=options.CurrentValue.Enabled,Configuration=await repository.ConfigAsync(ct)};}
    public async Task<EmailConfig> SaveConfigAsync(EmailConfigInput input,CancellationToken ct)
    {
        Validate(input);
        if(input.SenderName?.IndexOfAny(['\r','\n'])>=0||!NotificationSecurity.Mailbox(input.SenderEmail)||input.ExpectedRowVersion is {Length:not 8})throw new BusinessException(NotificationConstants.Validation);
        if(input.IsEnabled)NotificationSecurity.RuntimeOptions(options.CurrentValue);
        await Require(NotificationConstants.Config,ct);return await repository.SaveConfigAsync(input,NotificationSecurity.Actor(User),ct);
    }
    public async Task<List<ThongBaoCauHinh>> ChannelConfigsAsync(string? maKenh,CancellationToken ct)
    {
        if(maKenh?.Length>20)throw new BusinessException(NotificationConstants.Validation);
        await Require(NotificationConstants.Config,ct);
        return await repository.ChannelConfigsAsync(string.IsNullOrWhiteSpace(maKenh)?null:maKenh.Trim(),ct);
    }
    public async Task<ThongBaoCauHinh> ChannelConfigAsync(long id,CancellationToken ct)
    {
        if(id<=0)throw new BusinessException(NotificationConstants.Validation);
        await Require(NotificationConstants.Config,ct);
        return await repository.ChannelConfigAsync(id,ct)??throw new BusinessException(NotificationConstants.NotFound);
    }
    public async Task<ThongBaoCauHinh> CreateChannelConfigAsync(ThongBaoCauHinhInput input,CancellationToken ct)
    {
        Validate(input);
        ValidateChannelConfig(input,false);
        await Require(NotificationConstants.Config,ct);
        return await repository.CreateChannelConfigAsync(input,NotificationSecurity.Actor(User),ct);
    }
    public async Task<ThongBaoCauHinh> UpdateChannelConfigAsync(long id,ThongBaoCauHinhInput input,CancellationToken ct)
    {
        if(id<=0)throw new BusinessException(NotificationConstants.Validation);
        Validate(input);
        ValidateChannelConfig(input,true);
        await Require(NotificationConstants.Config,ct);
        return await repository.UpdateChannelConfigAsync(id,input,NotificationSecurity.Actor(User),ct);
    }
    public async Task<object> DeleteChannelConfigAsync(long id,CancellationToken ct)
    {
        if(id<=0)throw new BusinessException(NotificationConstants.Validation);
        await Require(NotificationConstants.Config,ct);
        await repository.DeleteChannelConfigAsync(id,NotificationSecurity.Actor(User),ct);
        return new {Id=id,Deleted=true};
    }
    private static void ValidateChannelConfig(ThongBaoCauHinhInput input,bool update)
    {
        input.MaKenh=input.MaKenh.Trim().ToUpperInvariant();
        input.Provider=input.Provider.Trim();
        input.SenderEmail=string.IsNullOrWhiteSpace(input.SenderEmail)?null:input.SenderEmail.Trim();
        input.SmtpHost=string.IsNullOrWhiteSpace(input.SmtpHost)?null:input.SmtpHost.Trim();
        input.SecretReference=string.IsNullOrWhiteSpace(input.SecretReference)?null:input.SecretReference.Trim();
        if(input.ExpectedRowVersion is {Length:not 8}||update&&input.ExpectedRowVersion is null||!update&&input.ExpectedRowVersion is not null
            ||input.SenderName?.IndexOfAny(['\r','\n'])>=0
            ||input.SenderEmail is not null&&!NotificationSecurity.Mailbox(input.SenderEmail))
            throw new BusinessException(NotificationConstants.Validation);
        if(input.MaKenh==NotificationConstants.Email
            &&(input.Provider!=NotificationConstants.Provider||input.SmtpHost!="smtp.gmail.com"||input.SmtpPort!=587||!input.UseStartTls
                ||!NotificationSecurity.Mailbox(input.SenderEmail)||string.IsNullOrWhiteSpace(input.SecretReference)))
            throw new BusinessException(NotificationConstants.Validation);
    }
    public async Task<List<NotificationTemplate>> TemplatesAsync(int page,int pageSize,CancellationToken ct)
    {
        if(page<1||pageSize is <1 or >200)throw new BusinessException(NotificationConstants.Validation);
        await Require(NotificationConstants.Template,ct);return await repository.TemplatesAsync(page,pageSize,ct);
    }
    public async Task<NotificationTemplate> TemplateAsync(long id,CancellationToken ct)
    {
        await Require(NotificationConstants.Template,ct);
        if(id<=0)throw new BusinessException(NotificationConstants.Validation);
        return await repository.TemplateAsync(id,ct)??throw new BusinessException(NotificationConstants.NotFound);
    }
    public async Task<NotificationTemplate> SaveTemplateAsync(TemplateInput input,CancellationToken ct)
    {
        Validate(input);await Require(NotificationConstants.Template,ct);
        ValidateTemplateContent(input);
        return await repository.SaveTemplateAsync(input,NotificationSecurity.Actor(User),ct);
    }
    public async Task<NotificationTemplate> UpdateTemplateAsync(long id,TemplateInput input,CancellationToken ct)
    {
        if(id<=0)throw new BusinessException(NotificationConstants.Validation);
        Validate(input);await Require(NotificationConstants.Template,ct);
        var current=await repository.TemplateAsync(id,ct);
        if(current is null||!current.IsActive)throw new BusinessException(NotificationConstants.NotFound);
        if(!string.Equals(current.MaMau,input.MaMau,StringComparison.Ordinal))throw new BusinessException(NotificationConstants.Validation);
        ValidateTemplateContent(input);
        return await repository.UpdateTemplateAsync(id,input,NotificationSecurity.Actor(User),ct);
    }
    public async Task<object> DeleteTemplateAsync(long id,CancellationToken ct)
    {
        if(id<=0)throw new BusinessException(NotificationConstants.Validation);
        await Require(NotificationConstants.Template,ct);
        await repository.DeleteTemplateAsync(id,NotificationSecurity.Actor(User),ct);
        return new {Id=id,IsActive=false};
    }
    private void ValidateTemplateContent(TemplateInput input)
    {
        var sample=new Dictionary<string,string>(StringComparer.Ordinal);
        var matches=Regex.Matches(input.TieuDe+input.NoiDung,@"\{\{([A-Za-z][A-Za-z0-9_]{0,63})\}\}",RegexOptions.None,TimeSpan.FromSeconds(1));
        foreach(Match match in matches)sample[match.Groups[1].Value]=match.Groups[1].Value=="DuongDanLichCong"
            ?"https://"+(options.CurrentValue.AllowedLinkHosts.FirstOrDefault()??"invalid.invalid")+"/lich-cong":"sample";
        renderer.Render(input.TieuDe,input.NoiDung,sample,options.CurrentValue.AllowedLinkHosts);
    }
    public async Task<RenderedEmail> PreviewAsync(PreviewInput input,CancellationToken ct)
    {
        Validate(input);await Require(NotificationConstants.Send,ct);
        var template=await repository.TemplateAsync(input.MauId,ct);
        if(template is null||!template.IsActive||template.MaKenh!=NotificationConstants.Email)throw new BusinessException(NotificationConstants.NotFound);
        return renderer.Render(template.TieuDe??"",template.NoiDung,input.Variables,options.CurrentValue.AllowedLinkHosts);
    }
    public async Task<object> TestAsync(TestEmailInput input,CancellationToken ct)
    {
        Validate(input);NotificationSecurity.Permission(User,NotificationConstants.Config);
        if(!options.CurrentValue.Enabled)throw new BusinessException(NotificationConstants.Unavailable);
        if(!NotificationSecurity.Mailbox(input.To)||!options.CurrentValue.AllowedTestRecipients.Contains(input.To,StringComparer.OrdinalIgnoreCase))throw new BusinessException(NotificationConstants.Forbidden);
        await Require(NotificationConstants.Config,ct);
        var config=await repository.ConfigAsync(ct);
        if(config is null||!config.IsEnabled)throw new BusinessException(NotificationConstants.Unavailable);
        NotificationSecurity.RuntimeOptions(options.CurrentValue);
        var actor=NotificationSecurity.Actor(User);
        long id=await repository.EnqueueAsync(new(null,input.To,null,"HRMS SMTP test","<p>HRMS notification test.</p>","SMTP_TEST",actor,input.RequestId,
            NotificationSecurity.Idempotency("SMTP_TEST",input.RequestId,actor),config.MaxRetry),ct);
        // Queued, not a claim that SMTP has accepted it. Worker owns delivery and audit.
        return new {OutboxId=id,Accepted=true};
    }
}
