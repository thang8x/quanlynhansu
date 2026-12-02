using System.Data;
using HrmsApi.Dto.Notifications;

namespace HrmsApi.Repositories.Notifications;

public interface INotificationPublicationRepository
{
    Task<PublicationDraft> PrepareAsync(PublicationInput input,string actor,string key,NotificationScope scope,IUnitOfWorks uow,CancellationToken ct);
    Task FinishAsync(long versionId,string rows,string skips,int retry,IUnitOfWorks uow,CancellationToken ct);
    Task<PublishedView?> GetAsync(long publicationId,int version,NotificationScope scope,CancellationToken ct);
}
public sealed partial class NotificationRepository:INotificationPublicationRepository
{
    public Task<PublicationDraft> PrepareAsync(PublicationInput x,string actor,string key,NotificationScope scope,IUnitOfWorks uow,CancellationToken ct)=>Run("PreparePublication",ct,async command=>
    {
        await using var reader=await command.ExecuteReaderAsync(ct);var recipients=await reader.MapToListAsync<PublicationRecipient>(ct);
        await reader.NextResultAsync(ct);var result=(await reader.MapToListAsync<PublicationDraft>(ct)).SingleOrDefault()??throw new InvalidOperationException("Publication result required");
        result.Recipients=recipients;return result;
    },[P("@MaBoPhan",SqlDbType.Char,x.MaBoPhan,2),P("@TuNgay",SqlDbType.Date,x.TuNgay.Date),P("@DenNgay",SqlDbType.Date,x.DenNgay.Date),L("@MauId",x.MauId),N("@Actor",actor,100),V("@RequestKey",key,200),P("@Global",SqlDbType.Bit,scope.Global),N("@AllowedDepartment",scope.Department,100)],uow);
    public Task FinishAsync(long versionId,string rows,string skips,int retry,IUnitOfWorks uow,CancellationToken ct)=>Execute("FinishPublication",ct,[L("@VersionId",versionId),N("@Rows",rows,-1),N("@Skips",skips,-1),I("@MaxRetry",retry)],uow);
    public Task<PublishedView?> GetAsync(long publicationId,int version,NotificationScope scope,CancellationToken ct)=>Run<PublishedView?>("GetPublication",ct,async command=>
    {
        await using var reader=await command.ExecuteReaderAsync(ct);var publication=(await reader.MapToListAsync<PublicationResult>(ct)).SingleOrDefault();
        if(publication is null)return null;
        await reader.NextResultAsync(ct);var rows=await reader.MapToListAsync<PublishedSchedule>(ct);
        return new PublishedView(new PublicationMetadata(publication.PublicationId,publication.VersionId,publication.PhienBan,publication.TuNgay,publication.DenNgay,publication.MaBoPhan),rows);
    },[L("@PublicationId",publicationId),I("@Version",version),P("@Global",SqlDbType.Bit,scope.Global),N("@MaBoPhan",scope.Department,100),N("@MaNhanVien",scope.Employee,100)]);
}
