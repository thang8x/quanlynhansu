using System.Globalization;
using System.Text;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Notifications;
using Microsoft.Extensions.Options;

namespace HrmsApi.Services.Notifications;

public sealed class NotificationPublicationService(INotificationPublicationRepository publications,INotificationRepository repository,
    IUnitOfWorks uow,IHttpContextAccessor context,IOptionsMonitor<NotificationEmailOptions> options,NotificationTemplateRenderer renderer,ILogger<NotificationPublicationService> logger)
{
    private System.Security.Claims.ClaimsPrincipal User=>context.HttpContext?.User??throw new BusinessException(NotificationConstants.Forbidden);
    public async Task<PublicationResult> PublishAsync(PublicationInput input,CancellationToken ct)
    {
        NotificationSecurity.Permission(User,NotificationConstants.Send);
        if(!ServiceValidation.Annotations(input)||input.TuNgay.Year<2000||input.DenNgay.Date<input.TuNgay.Date||(input.DenNgay.Date-input.TuNgay.Date).TotalDays>30)
            throw new BusinessException(NotificationConstants.Validation);
        var scope=NotificationSecurity.Scope(User);
        if(!scope.Global&&scope.Department!=input.MaBoPhan)throw new BusinessException(NotificationConstants.Forbidden);
        if(!await repository.ReadyAsync(ct))throw new BusinessException(NotificationConstants.Unavailable);
        string actor=NotificationSecurity.Actor(User);
        string key=NotificationSecurity.Idempotency("PUBLICATION_REQUEST",input.RequestId,actor);
        await uow.BeginTransactionAsync();
        try
        {
            var draft=await publications.PrepareAsync(input,actor,key,scope,uow,ct);
            if(draft.Replay){await uow.CommitAsync();return ToResult(draft);}
            if(draft.Recipients.Count>NotificationConstants.MaxPublicationRecipients)throw new BusinessException(NotificationConstants.Validation);
            var config=await repository.ConfigAsync(ct); // No SMTP; flag may be off while publication is queued.
            int maxRetry=config?.MaxRetry??3;
            var settings=options.CurrentValue;
            if(!Uri.TryCreate(settings.ScheduleBaseUrl,UriKind.Absolute,out var baseUri)||baseUri.Query.Length!=0||baseUri.Fragment.Length!=0)throw new BusinessException(NotificationConstants.Unavailable);
            var target=baseUri.AbsoluteUri+"?publicationId="+draft.PublicationId.ToString(CultureInfo.InvariantCulture)+"&version="+draft.PhienBan.ToString(CultureInfo.InvariantCulture);
            var emails=new List<PublicationEmail>();var skipped=new List<PublicationSkip>();long bytes=0;
            foreach(var recipient in draft.Recipients)
            {
                ct.ThrowIfCancellationRequested();
                if(!NotificationSecurity.Mailbox(recipient.Email)){skipped.Add(new(recipient.MaNhanVien,string.IsNullOrWhiteSpace(recipient.Email)?"MISSING_EMAIL":"INVALID_EMAIL"));continue;}
                var variables=new Dictionary<string,string>(StringComparer.Ordinal)
                {
                    ["HoTenNhanVien"]=recipient.HoTen,["Thang"]=input.TuNgay.Month.ToString(CultureInfo.InvariantCulture),["Nam"]=input.TuNgay.Year.ToString(CultureInfo.InvariantCulture),
                    ["TenBoPhan"]=draft.TenBoPhan,["DuongDanLichCong"]=target,["PhienBan"]=draft.PhienBan.ToString(CultureInfo.InvariantCulture)
                };
                var rendered=renderer.Render(draft.SubjectTemplate,draft.HtmlTemplate,variables,settings.AllowedLinkHosts);
                bytes+=Math.Max(Encoding.UTF8.GetByteCount(rendered.Html),rendered.Html.Length*2L)+2000;
                if(bytes>NotificationConstants.MaxPublicationBytes)throw new BusinessException(NotificationConstants.Validation);
                emails.Add(new(recipient.MaNhanVien,recipient.Email!,recipient.HoTen,rendered.Subject,rendered.Html,
                    NotificationSecurity.Idempotency(draft.PublicationId.ToString(CultureInfo.InvariantCulture),draft.PhienBan.ToString(CultureInfo.InvariantCulture),recipient.MaNhanVien)));
            }
            // Validate the destination even if the selected template contains no hyperlink.
            NotificationTemplateRenderer.ValidateHtml("<a href=\""+System.Text.Encodings.Web.HtmlEncoder.Default.Encode(target)+"\">schedule</a>",settings.AllowedLinkHosts);
            await publications.FinishAsync(draft.VersionId,JsonSerializer.Serialize(emails),JsonSerializer.Serialize(skipped),maxRetry,uow,ct);
            await repository.CancelSupersededAsync("LICH_CONG",draft.PublicationId.ToString(CultureInfo.InvariantCulture),draft.PhienBan.ToString(CultureInfo.InvariantCulture),uow,ct);
            ct.ThrowIfCancellationRequested();await uow.CommitAsync();
            draft.SoThongBao=emails.Count;draft.SoBoQua=skipped.Count;
            logger.LogInformation("Attendance publication {PublicationId} version {Version} notifications {Count} skipped {Skipped}",draft.PublicationId,draft.PhienBan,emails.Count,skipped.Count);
            return ToResult(draft);
        }
        catch {try{await uow.RollbackAsync();}catch(Exception ex){logger.LogWarning("Publication rollback unavailable {ErrorType}",ex.GetType().Name);}throw;}
    }
    public async Task<PublishedView> GetAsync(long publicationId,int version,CancellationToken ct)
    {
        NotificationSecurity.Permission(User,NotificationConstants.View);
        if(publicationId<=0||version<1)throw new BusinessException(NotificationConstants.Validation);
        return await publications.GetAsync(publicationId,version,NotificationSecurity.Scope(User),ct)??throw new BusinessException(NotificationConstants.NotFound);
    }
    private static PublicationResult ToResult(PublicationDraft x)=>new(){PublicationId=x.PublicationId,VersionId=x.VersionId,PhienBan=x.PhienBan,DotGuiId=x.DotGuiId,MauId=x.MauId,TuNgay=x.TuNgay,DenNgay=x.DenNgay,MaBoPhan=x.MaBoPhan,SoThongBao=x.SoThongBao,SoBoQua=x.SoBoQua,Replay=x.Replay};
}
