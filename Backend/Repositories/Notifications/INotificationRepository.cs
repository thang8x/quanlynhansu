using HrmsApi.Dto.Notifications;

namespace HrmsApi.Repositories.Notifications;

public interface INotificationRepository
{
    Task<bool> ReadyAsync(CancellationToken ct);
    Task<EmailConfig?> ConfigAsync(CancellationToken ct);
    Task<EmailConfig> SaveConfigAsync(EmailConfigInput input,string actor,CancellationToken ct);
    Task<List<ThongBaoCauHinh>> ChannelConfigsAsync(string? maKenh,CancellationToken ct);
    Task<ThongBaoCauHinh?> ChannelConfigAsync(long id,CancellationToken ct);
    Task<ThongBaoCauHinh> CreateChannelConfigAsync(ThongBaoCauHinhInput input,string actor,CancellationToken ct);
    Task<ThongBaoCauHinh> UpdateChannelConfigAsync(long id,ThongBaoCauHinhInput input,string actor,CancellationToken ct);
    Task DeleteChannelConfigAsync(long id,string actor,CancellationToken ct);
    Task<List<NotificationTemplate>> TemplatesAsync(int page,int pageSize,CancellationToken ct);
    Task<NotificationTemplate?> TemplateAsync(long id,CancellationToken ct);
    Task<NotificationTemplate> SaveTemplateAsync(TemplateInput input,string actor,CancellationToken ct);
    Task<NotificationTemplate> UpdateTemplateAsync(long id,TemplateInput input,string actor,CancellationToken ct);
    Task DeleteTemplateAsync(long id,string actor,CancellationToken ct);
    Task<NotificationPage> ListAsync(NotificationFilter filter,NotificationScope scope,CancellationToken ct);
    Task<bool> AccessAsync(long? outbox,long? batch,NotificationScope scope,CancellationToken ct);
    Task<List<NotificationHistory>> HistoryAsync(long id,int page,int pageSize,CancellationToken ct);
    Task<BatchStatistics?> StatisticsAsync(long batch,CancellationToken ct);
    Task RetryAsync(long id,string actor,string reason,CancellationToken ct);
    Task CancelAsync(long id,string actor,string reason,CancellationToken ct);
    Task ResolveAsync(long id,string actor,ResolveInput input,CancellationToken ct);
    Task<List<OutboxItem>> ClaimAsync(string worker,int seconds,CancellationToken ct);
    Task<OutboxItem?> RenderedAsync(long id,CancellationToken ct);
    Task<OutboxItem> FreezeAsync(long id,string worker,int attempt,string subject,string html,CancellationToken ct);
    Task CompleteAsync(NotificationCompletion completion,CancellationToken ct);
    Task RecoverAsync(CancellationToken ct);
    Task CancelSupersededAsync(string type,string reference,string version,IUnitOfWorks uow,CancellationToken ct);
    Task<long> EnqueueAsync(EnqueueNotification request,CancellationToken ct,IUnitOfWorks? uow=null);
}
