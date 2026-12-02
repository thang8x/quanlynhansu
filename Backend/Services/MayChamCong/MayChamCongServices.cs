using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.MayChamCong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.MayChamCong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceValidation;
using static HrmsApi.Common.ServiceResults;
using C=HrmsApi.Constants.MayChamCongConstants;
namespace HrmsApi.Services.MayChamCong;

public sealed class MayChamCongServices(IMayChamCongRepositories data,IUnitOfWorks uow,IHttpContextAccessor context,
    ILogger<MayChamCongServices> logger,TimeProvider? timeProvider=null) : IMayChamCongServices
{
    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try
        {
            context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser,C.ActorMaxLength);
            var user=context.HttpContext!.User;
            Require(user.IsInRole(PermissionConstants.POLICY_ADMIN) || user.IsInRole(PermissionConstants.POLICY_HR_STAFF),ErrorMessagesCode.Authorization.AccessDenied);
            return Success(await action());
        }
        catch(BusinessException ex) {return Failure<T>(ex.Message);}
        catch(SqlException ex) when(ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint) {return Failure<T>(C.Duplicate);}
        catch(Exception ex) {logger.LogError(ex,"MayChamCong operation failed");return Failure<T>(ErrorMessagesCode.Common.InternalError);}
    }
    private static TaoMayChamCongDto Normalize(TaoMayChamCongDto input)
    {
        Require(input!=null,ErrorMessagesCode.Common.InvalidInput);
        var name=input!.TenThietBi?.Trim() ?? string.Empty;
        var location=string.IsNullOrWhiteSpace(input.DiaDiem)?null:input.DiaDiem.Trim();
        var deviceType=input.LoaiThietBi?.Trim() ?? string.Empty;
        Require(name.Length is >0 and <=C.NameMaxLength && (location?.Length ?? 0)<=C.LocationMaxLength
            && deviceType.Length is >0 and <=C.DeviceTypeMaxLength && deviceType.All(c=>c is >= ' ' and <= '~'),ErrorMessagesCode.Common.InvalidInput);
        return new(){TenThietBi=name,DiaDiem=location,LoaiThietBi=deviceType,IsActive=input.IsActive};
    }
    public Task<ActionResults<List<MayChamCongDto>>> GetAll(string? keyword=null,bool? isActive=null) => Execute(async()=>
    {
        keyword=string.IsNullOrWhiteSpace(keyword)?null:keyword.Trim();
        Require((keyword?.Length ?? 0)<=C.LocationMaxLength,ErrorMessagesCode.Common.InvalidInput);
        return await data.GetAll(uow,keyword,isActive);
    });
    public Task<ActionResults<MayChamCongDto>> GetDetails(int maThietBi) => Execute(async()=>
    {
        Require(maThietBi>0,ErrorMessagesCode.Common.InvalidInput);
        return await data.GetDetails(maThietBi,uow) ?? throw new BusinessException(C.NotFound);
    });
    public Task<ActionResults<MayChamCongDto>> TaoMayChamCongMoi(TaoMayChamCongDto input) => Execute(async()=>
    {
        var row=Normalize(input);
        var now=TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(),C.BusinessTimeZone).DateTime;
        now=new DateTime(now.Ticks-now.Ticks%TimeSpan.TicksPerSecond,DateTimeKind.Unspecified);
        return await uow.TransactionAsync(async()=>
        {
            var saved=await data.TaoMayChamCongMoi(row,now,uow);
            Require(saved is {MaThietBi:>0},ErrorMessagesCode.Common.InternalError);return saved!;
        });
    });
    public Task<ActionResults<MayChamCongDto>> CapNhatMayChamCong(CapNhatMayChamCongDto input) => Execute(async()=>
    {
        Require(input!=null && input.MaThietBi>0,ErrorMessagesCode.Common.InvalidInput);var row=Normalize(input!);
        var normalized=new CapNhatMayChamCongDto {MaThietBi=input!.MaThietBi,TenThietBi=row.TenThietBi,DiaDiem=row.DiaDiem,LoaiThietBi=row.LoaiThietBi,IsActive=row.IsActive};
        return await uow.TransactionAsync(async()=>await data.CapNhatMayChamCong(normalized,uow) ?? throw new BusinessException(C.NotFound));
    });
    public Task<ActionResults<bool>> DisableMayChamCong(DisableMayChamCongDto input) => Execute(async()=>
    {
        Require(input!=null && input.MaThietBi>0,ErrorMessagesCode.Common.InvalidInput);
        return await uow.TransactionAsync(async()=>
        {
            _=await data.DisableMayChamCong(input!.MaThietBi,uow) ?? throw new BusinessException(C.NotFound);return true;
        });
    });
}
