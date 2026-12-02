using HotChocolate.Authorization;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Controllers.DongBoChamCong;

[ExtendObjectType(typeof(RootMutations))]
public sealed class DongBoChamCongMutations
{
    [Authorize(Roles=new[]{PermissionConstants.POLICY_ADMIN,PermissionConstants.POLICY_HR_STAFF})]
    public async Task<ActionResults<AttendanceInsertResult>> BatDauDongBoMayChamCong(List<AttendanceFrontendRow> rows,
        [Service] AttendanceSyncService service,[Service] IHttpContextAccessor context,[Service] ILogger<DongBoChamCongMutations> logger,CancellationToken ct)
    {
        try
        {
            var actor=context.RequireCurrentUserName(C.AccessDenied,50);
            using var timeout=CancellationTokenSource.CreateLinkedTokenSource(ct);timeout.CancelAfter(TimeSpan.FromMinutes(C.ImportTimeoutMinutes));
            return new(){Data=await service.InsertRowsAsync(rows,actor,timeout.Token)};
        }
        catch(BusinessException ex){return new(){IsResults=false,Message=ex.Message};}
        catch(OperationCanceledException){return new(){IsResults=false,Message=ErrorMessagesCode.System.RequestTimeout};}
        catch(Exception ex){logger.LogError(ex,"Frontend attendance row sync failed");return new(){IsResults=false,Message=ErrorMessagesCode.Common.InternalError};}
    }

    // Một request GraphQL chỉ ghi tối đa một SQL transaction-sized batch; client gửi tuần tự các lô lớn hơn.
    // Retry sau mất response được SQL dedup theo khóa nghiệp vụ, nhưng không replay lại thống kê response cũ.
    [Authorize(Roles=new[]{PermissionConstants.POLICY_ADMIN,PermissionConstants.POLICY_HR_STAFF})]
    public async Task<ActionResults<AttendanceInsertResult>> GhiNhanMayChamCongTheoLo(List<AttendanceFrontendRow> rows,
        [Service] AttendanceSyncService service,[Service] IHttpContextAccessor context,[Service] ILogger<DongBoChamCongMutations> logger,CancellationToken ct)
    {
        try
        {
            if(rows is null || rows.Count is < 1 or > C.BulkBatchSize)throw new BusinessException(C.RowInvalid);
            var actor=context.RequireCurrentUserName(C.AccessDenied,50);
            using var timeout=CancellationTokenSource.CreateLinkedTokenSource(ct);timeout.CancelAfter(TimeSpan.FromMinutes(C.ImportTimeoutMinutes));
            return new(){Data=await service.InsertRowsAsync(rows,actor,timeout.Token)};
        }
        catch(BusinessException ex){return new(){IsResults=false,Message=ex.Message};}
        catch(OperationCanceledException){return new(){IsResults=false,Message=ErrorMessagesCode.System.RequestTimeout};}
        catch(Exception ex){logger.LogError(ex,"GraphQL machine attendance batch insert failed");return new(){IsResults=false,Message=ErrorMessagesCode.Common.InternalError};}
    }
}
