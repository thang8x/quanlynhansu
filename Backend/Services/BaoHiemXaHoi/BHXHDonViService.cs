using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BaoHiemXaHoi;

public sealed class BHXHDonViService(BHXHDonViData data, IHttpContextAccessor context, ILogger<BHXHDonViService> logger)
{
    private const string NotFound = "BHXH_DON_VI_NOT_FOUND";
    private const string Duplicate = "BHXH_DON_VI_ALREADY_EXISTS";
    private const string InvalidInput = ErrorMessagesCode.Common.InvalidInput;

    public Task<ActionResults<BHXHDonViPage>> GetListAsync(string? capDonVi, string? trangThai,
        long? idDonViCha, int pageIndex, int pageSize) => ExecuteAsync(() =>
    {
        Require((capDonVi is null || ValidLevel(capDonVi)) && ValidStatus(trangThai) &&
            idDonViCha is null or > 0, InvalidInput);
        Require(pageIndex >= PagingConstants.FirstPage && pageSize is >= 1 and <= PagingConstants.MaxPageSize,
            InvalidInput);
        return data.GetListAsync(capDonVi, trangThai, idDonViCha, pageIndex, pageSize);
    });

    public Task<ActionResults<BHXHDonViDto>> GetDetailAsync(long id) => ExecuteAsync(async () =>
    {
        Require(id > 0, InvalidInput);
        return await data.GetDetailAsync(id) ?? throw new BusinessException(NotFound);
    });

    public Task<ActionResults<BHXHDonViDto>> SaveAsync(long? id, BHXHDonViInput input) => ExecuteAsync(async () =>
    {
        Require((id is null or > 0) && Annotations(input), InvalidInput);
        Require(ValidCode(input.MaDonVi, 40) && ValidLevel(input.CapDonVi) && ValidStatus(input.TrangThai),
            InvalidInput);
        Require(ValidOptionalText(input.MaCoQuanBHXH, 30) && ValidOptionalText(input.MaDinhDanhLienThong, 50) &&
            ValidOptionalText(input.DienThoai, 30) && ValidOptionalText(input.Email, 150), InvalidInput);
        Require(input.IdDonViCha is null || (input.IdDonViCha > 0 && input.IdDonViCha != id), InvalidInput);
        Require(input.NgayHieuLuc is null || input.NgayHetHieuLuc is null ||
            input.NgayHetHieuLuc >= input.NgayHieuLuc, InvalidInput);
        return await data.SaveAsync(id, input) ?? throw new BusinessException(NotFound);
    });

    public Task<ActionResults<bool?>> DeleteAsync(long id) => ExecuteAsync<bool?>(async () =>
    {
        Require(id > 0, InvalidInput);
        Require(await data.DeleteAsync(id) == 1, NotFound);
        return true;
    });

    private static bool ValidLevel(string value) => value is "COSO" or "TINH" or "TRUNGUONG";

    private static bool ValidStatus(string? value) => value is null or "ACTIVE" or "INACTIVE";

    private static bool ValidOptionalText(string? value, int maxLength) =>
        value is null || (value.Length <= maxLength && value.All(c => c is >= ' ' and <= '~'));

    private async Task<ActionResults<T>> ExecuteAsync<T>(Func<Task<T>> action)
    {
        try
        {
            Require(context.HttpContext?.User.Identity?.IsAuthenticated == true,
                ErrorMessagesCode.Common.InvalidCurrentUser);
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
            logger.LogError(ex, "BHXHDonVi operation failed");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
