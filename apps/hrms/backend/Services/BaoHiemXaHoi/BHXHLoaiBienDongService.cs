using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BaoHiemXaHoi;

public sealed class BHXHLoaiBienDongService(BHXHLoaiBienDongData data, IHttpContextAccessor context,
    ILogger<BHXHLoaiBienDongService> logger, TimeProvider? timeProvider = null)
{
    private const string NotFound = "BHXH_LOAI_BIEN_DONG_NOT_FOUND";
    private const string Duplicate = "BHXH_LOAI_BIEN_DONG_ALREADY_EXISTS";
    private const string InvalidInput = ErrorMessagesCode.Common.InvalidInput;
    private const string InvalidCurrentUser = ErrorMessagesCode.Common.InvalidCurrentUser;

    public Task<ActionResults<BHXHLoaiBienDongPage>> GetListAsync(
        string? nhomBienDong, bool? trangThai, int pageIndex, int pageSize) => ExecuteAsync(() =>
    {
        Require(nhomBienDong is null || ValidCode(nhomBienDong, 20), InvalidInput);
        Require(pageIndex >= PagingConstants.FirstPage && pageSize is >= 1 and <= PagingConstants.MaxPageSize,
            InvalidInput);
        return data.GetListAsync(nhomBienDong, trangThai, pageIndex, pageSize);
    });

    public Task<ActionResults<BHXHLoaiBienDongDto>> GetDetailAsync(string maLoaiBienDong) => ExecuteAsync(async () =>
    {
        Require(ValidCode(maLoaiBienDong, 30), InvalidInput);
        return await data.GetDetailAsync(maLoaiBienDong) ?? throw new BusinessException(NotFound);
    });

    public Task<ActionResults<BHXHLoaiBienDongDto>> SaveAsync(
        string maLoaiBienDong, BHXHLoaiBienDongInput input, bool create) => ExecuteAsync(async () =>
    {
        Require(ValidCode(maLoaiBienDong, 30) && Annotations(input) && ValidCode(input.NhomBienDong, 20),
            InvalidInput);
        var actor = context.RequireCurrentUserName(InvalidCurrentUser, 100);
        var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(),
            KyChamCongConstants.BusinessTimeZone).DateTime;

        return await data.SaveAsync(maLoaiBienDong, input, actor, now, create) ??
            throw new BusinessException(NotFound);
    });

    public Task<ActionResults<bool?>> DeleteAsync(string maLoaiBienDong) => ExecuteAsync<bool?>(async () =>
    {
        Require(ValidCode(maLoaiBienDong, 30), InvalidInput);
        context.RequireCurrentUserName(InvalidCurrentUser, 100);
        Require(await data.DeleteAsync(maLoaiBienDong) == 1, NotFound);
        return true;
    });

    private async Task<ActionResults<T>> ExecuteAsync<T>(Func<Task<T>> action)
    {
        try
        {
            Require(context.HttpContext?.User.Identity?.IsAuthenticated == true, InvalidCurrentUser);
            return Success(await action());
        }
        catch (BusinessException ex)
        {
            return Failure<T>(ex.Message);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateConstraint or SqlErrorNumbers.DuplicateIndex)
        {
            return Failure<T>(Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<T>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "BHXHLoaiBienDong operation failed");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
