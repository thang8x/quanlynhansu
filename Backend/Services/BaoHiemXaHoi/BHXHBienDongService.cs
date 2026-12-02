using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BaoHiemXaHoi;

public sealed class BHXHBienDongService(BHXHBienDongData data, IHttpContextAccessor context,
    ILogger<BHXHBienDongService> logger, TimeProvider? timeProvider = null)
{
    private const string NotFound = "BHXH_BIEN_DONG_NOT_FOUND";
    private const string InvalidInput = ErrorMessagesCode.Common.InvalidInput;
    private const string InvalidCurrentUser = ErrorMessagesCode.Common.InvalidCurrentUser;
    private const decimal MaxAmount = 999_999_999_999_999_999m;

    public Task<ActionResults<BHXHBienDongPage>> GetListAsync(string? maNV, string? thangNam,
        string? maLoaiBienDong, string? trangThai, int pageIndex, int pageSize) => ExecuteAsync(() =>
    {
        Require(OptionalCode(maNV, 6) && OptionalCode(thangNam, 7) &&
            OptionalCode(maLoaiBienDong, 30) && OptionalCode(trangThai, 30), InvalidInput);
        Require(pageIndex >= PagingConstants.FirstPage && pageSize is >= 1 and <= PagingConstants.MaxPageSize,
            InvalidInput);
        return data.GetListAsync(maNV, thangNam, maLoaiBienDong, trangThai, pageIndex, pageSize);
    });

    public Task<ActionResults<BHXHBienDongDto>> GetDetailAsync(long maBienDong) => ExecuteAsync(async () =>
    {
        Require(maBienDong > 0, InvalidInput);
        return await data.GetDetailAsync(maBienDong) ?? throw new BusinessException(NotFound);
    });

    public Task<ActionResults<BHXHBienDongDto>> SaveAsync(long? maBienDong, BHXHBienDongInput input) =>
        ExecuteAsync(async () =>
        {
            Require(maBienDong is null or > 0 && Annotations(input), InvalidInput);
            Require(ValidCode(input.MaNV, 6) && ValidCode(input.ThangNam, 7) && ValidCode(input.TrangThai, 30) &&
                OptionalCode(input.MaLoaiBienDong, 30) && OptionalCode(input.MaSoBHXH, 20) &&
                OptionalCode(input.NguonPhatSinh, 30), InvalidInput);
            Require(input.DenThang is null || input.DenThang >= input.TuThang, InvalidInput);
            Require(ValidAmount(input.MucLuongDongCu) && ValidAmount(input.MucLuongDongMoi) &&
                ValidAmount(input.LuongChucDanh) && ValidAmount(input.PhuCapTinhDong) &&
                ValidAmount(input.KhoanBoSungTinhDong), InvalidInput);

            var actor = context.RequireCurrentUserName(InvalidCurrentUser, 100);
            var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(),
                KyChamCongConstants.BusinessTimeZone).DateTime;
            return await data.SaveAsync(maBienDong, input, actor, now) ?? throw new BusinessException(NotFound);
        });

    public Task<ActionResults<bool?>> DeleteAsync(long maBienDong) => ExecuteAsync<bool?>(async () =>
    {
        Require(maBienDong > 0, InvalidInput);
        context.RequireCurrentUserName(InvalidCurrentUser, 100);
        Require(await data.DeleteAsync(maBienDong) == 1, NotFound);
        return true;
    });

    private static bool OptionalCode(string? value, int maxLength) =>
        value is null || ValidCode(value, maxLength);

    private static bool ValidAmount(decimal? value) =>
        value is null || (value is >= -MaxAmount and <= MaxAmount && decimal.Truncate(value.Value) == value);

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
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<T>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "BHXHBienDong operation failed");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
