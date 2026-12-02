using HotChocolate.Authorization;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
namespace HrmsApi.Controllers.DongBoChamCong;

[ExtendObjectType(typeof(RootQueries))]
public sealed class DongBoChamCongQueries
{
    private static async Task<ActionResults<T>> Run<T>(Func<Task<T>> action,ILogger<DongBoChamCongQueries> logger)
    {
        try{return new(){Data=await action()};}
        catch(BusinessException ex){return new(){IsResults=false,Message=ex.Message};}
        catch(OperationCanceledException){return new(){IsResults=false,Message=ErrorMessagesCode.System.RequestTimeout};}
        catch(Exception ex){logger.LogError(ex,"Attendance audit query failed");return new(){IsResults=false,Message=ErrorMessagesCode.Common.InternalError};}
    }
    [Authorize(Roles=new[]{PermissionConstants.POLICY_ADMIN,PermissionConstants.POLICY_HR_STAFF})]
    public Task<ActionResults<DotDongBoDto>> DotDongBoChamCong(long id,[Service] AttendanceSyncService service,[Service] ILogger<DongBoChamCongQueries> logger,CancellationToken ct)=>Run(()=>service.GetAsync(id,ct),logger);
    [Authorize(Roles=new[]{PermissionConstants.POLICY_ADMIN,PermissionConstants.POLICY_HR_STAFF})]
    public Task<ActionResults<List<DotDongBoDto>>> DanhSachDotDongBoChamCong([Service] AttendanceSyncService service,[Service] ILogger<DongBoChamCongQueries> logger,CancellationToken ct,string? trangThai=null,int page=1,int pageSize=50)=>Run(()=>service.ListAsync(trangThai,page,pageSize,ct),logger);
    [Authorize(Roles=new[]{PermissionConstants.POLICY_ADMIN,PermissionConstants.POLICY_HR_STAFF})]
    public Task<ActionResults<List<LoiDongBoDto>>> LoiDongBoChamCong(long dotDongBoId,[Service] AttendanceSyncService service,[Service] ILogger<DongBoChamCongQueries> logger,CancellationToken ct,int page=1,int pageSize=50)=>Run(()=>service.ErrorsAsync(dotDongBoId,page,pageSize,ct),logger);
}
