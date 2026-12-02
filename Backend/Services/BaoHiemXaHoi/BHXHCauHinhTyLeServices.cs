using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BaoHiemXaHoi;

public sealed class BHXHCauHinhTyLeServices(IBHXHCauHinhTyLeData data, IHttpContextAccessor context,
    ILogger<BHXHCauHinhTyLeServices> logger, TimeProvider? timeProvider = null) : IBHXHCauHinhTyLeServices
{
    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try
        {
            Require(context.HttpContext?.User.Identity?.IsAuthenticated == true, ErrorMessagesCode.Common.InvalidCurrentUser);
            return Success(await action());
        }
        catch (BusinessException ex) { return Failure<T>(ex.Message); }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint) { return Failure<T>(ErrorMessagesCode.Common.ReferenceConflict); }
        catch (Exception ex) { logger.LogError(ex, "BHXH configuration operation failed"); return Failure<T>(ErrorMessagesCode.Common.InternalError); }
    }

    public Task<ActionResults<BHXHCauHinhTyLePage>> GetListAsync(bool? apDung, DateTime? ngay, int pageIndex, int pageSize) => Execute(() =>
    {
        Require(pageIndex >= PagingConstants.FirstPage && pageSize is >= 1 and <= PagingConstants.MaxPageSize, ErrorMessagesCode.Common.InvalidInput);
        return data.GetListAsync(apDung, ngay?.Date, pageIndex, pageSize);
    });

    public Task<ActionResults<BHXHCauHinhTyLeDto>> GetDetailAsync(int maCauHinh) => Execute(async () =>
    {
        Require(maCauHinh > 0, ErrorMessagesCode.Common.InvalidInput);
        return await data.GetDetailAsync(maCauHinh) ?? throw new BusinessException(BHXHConstants.NotFound);
    });

    public Task<ActionResults<BHXHCauHinhTyLeDto>> CreateAsync(BHXHCauHinhTyLeInput input) => Save(null, input);
    public Task<ActionResults<BHXHCauHinhTyLeDto>> UpdateAsync(int maCauHinh, BHXHCauHinhTyLeInput input) => Save(maCauHinh, input);
    private Task<ActionResults<BHXHCauHinhTyLeDto>> Save(int? id, BHXHCauHinhTyLeInput input) => Execute(async () =>
    {
        Require(id is null || id > 0, ErrorMessagesCode.Common.InvalidInput);
        if (input is null) throw new BusinessException(ErrorMessagesCode.Common.InvalidInput);
        Require(input.TuNgay != default && (!input.DenNgay.HasValue || input.DenNgay.Value.Date >= input.TuNgay.Date), BHXHConstants.InvalidDates);
        decimal[] rates = [input.TyLeDNBHXH, input.TyLeDNBHYT, input.TyLeDNBHTN, input.TyLeNLDBHXH, input.TyLeNLDBHYT, input.TyLeNLDBHTN];
        Require(rates.All(rate => rate >= BHXHConstants.MinRate && rate <= BHXHConstants.MaxRate && decimal.Round(rate, 2) == rate), BHXHConstants.InvalidRate);
        var note = string.IsNullOrWhiteSpace(input.GhiChu) ? null : input.GhiChu.Trim();
        Require((note?.Length ?? 0) <= BHXHConstants.NoteMaxLength, ErrorMessagesCode.Common.InvalidInput);
        var normalized = new BHXHCauHinhTyLeInput { TuNgay = input.TuNgay.Date, DenNgay = input.DenNgay?.Date,
            TyLeDNBHXH = input.TyLeDNBHXH, TyLeDNBHYT = input.TyLeDNBHYT, TyLeDNBHTN = input.TyLeDNBHTN,
            TyLeNLDBHXH = input.TyLeNLDBHXH, TyLeNLDBHYT = input.TyLeNLDBHYT, TyLeNLDBHTN = input.TyLeNLDBHTN, GhiChu = note, ApDung = input.ApDung };
        var user = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, BHXHConstants.ActorMaxLength);
        var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).DateTime;
        return await data.SaveAsync(id, normalized, user, now) ?? throw new BusinessException(BHXHConstants.NotFound);
    });

    public Task<ActionResults<bool?>> DeleteAsync(int maCauHinh) => Execute<bool?>(async () =>
    {
        Require(maCauHinh > 0, ErrorMessagesCode.Common.InvalidInput);
        context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, BHXHConstants.ActorMaxLength);
        Require(await data.DeleteAsync(maCauHinh) == 1, BHXHConstants.NotFound);
        return true;
    });
}
