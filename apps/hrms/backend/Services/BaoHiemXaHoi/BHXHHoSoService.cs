using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BaoHiemXaHoi;

public sealed class BHXHHoSoService(BHXHHoSoData data, IHttpContextAccessor context, ILogger<BHXHHoSoService> logger,
    TimeProvider? timeProvider = null)
{
    public Task<ActionResults<bool>> KiemTraHoSoAsync(string maNV, CancellationToken ct) => Execute(async () =>
    {
        bool? exists = await data.KiemTraHoSoAsync(ValidateMaNV(maNV), ct);
        Require(exists.HasValue, BHXHHoSoConstants.EmployeeNotFound);
        return exists.GetValueOrDefault();
    });

    public Task<ActionResults<BHXHHoSoPage>> GetPageAsync(int pageIndex, int pageSize, CancellationToken ct) => Execute(async () =>
    {
        Require(pageIndex >= PagingConstants.FirstPage && pageSize is >= 1 and <= PagingConstants.MaxPageSize,
            ErrorMessagesCode.Common.InvalidInput);
        return await data.GetPageAsync(null, pageIndex, pageSize, ct);
    });

    public async Task<BHXHHoSoDto> GetForExportAsync(string maNV, CancellationToken ct)
    {
        var page = await data.GetPageAsync(ValidateMaNV(maNV), 1, 1, ct);
        return page.Items.SingleOrDefault() ?? throw new BusinessException(BHXHHoSoConstants.NotFound);
    }

    public Task<ActionResults<bool>> SaveAsync(string maNV, BHXHToKhaiInput input, bool create) => Execute(async () =>
    {
        maNV = ValidateMaNV(maNV);
        string? soSo = input.SoSoBHXH?.Trim();
        if (soSo?.Length == 0) soSo = null;

        if (!input.DangKyLanDau)
        {
            Require(soSo is { Length: 10 } && soSo.All(char.IsAsciiDigit), BHXHHoSoConstants.InvalidInsuranceNumber);
        }

        // The storage limit still applies when the first-registration number is optional.
        Require(Fits(soSo, 15) && Fits(input.MaSoThueCaNhan, 15) && Fits(input.MaTheBHYT, 15)
            && Fits(input.MaNoiKhamChuaBenh, 10) && Fits(input.TenNoiKhamChuaBenh, 255)
            && Fits(input.CoQuanCapBaoHiemXaHoi, 100) && Fits(input.TinhThanhPho, 5), ErrorMessagesCode.Common.InvalidInput);

        int affected = await data.SaveAsync(maNV, input, soSo, create, Actor(), Now());
        Require(affected == 1, create ? BHXHHoSoConstants.EmployeeNotFound : BHXHHoSoConstants.NotFound);
        return true;
    });

    public Task<ActionResults<bool>> ChotSoAsync(string maNV, BHXHChotSoInput input) => Execute(async () =>
    {
        maNV = ValidateMaNV(maNV);
        Require(Fits(input.SoQuyetDinh, 50), ErrorMessagesCode.Common.InvalidInput);
        Require(await data.ChotSoAsync(maNV, input, Actor(), Now()) == 1, BHXHHoSoConstants.NotFound);
        return true;
    });

    public Task<ActionResults<bool>> CapSoAsync(string maNV, DateOnly ngayCapSo) => Execute(async () =>
    {
        Require(await data.CapSoAsync(ValidateMaNV(maNV), ngayCapSo, Actor(), Now()) == 1, BHXHHoSoConstants.NotFound);
        return true;
    });

    public Task<ActionResults<bool>> DeleteAsync(string maNV) => Execute(async () =>
    {
        maNV = ValidateMaNV(maNV);
        Actor();
        Require(await data.DeleteAsync(maNV) == 1, BHXHHoSoConstants.NotFound);
        return true;
    });

    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try { return Success(await action()); }
        catch (BusinessException ex) { return Failure<T>(ex.Message); }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<T>(BHXHHoSoConstants.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<T>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogError(ex, "BHXH employee record operation failed");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }

    private static string ValidateMaNV(string? maNV)
    {
        var normalized = maNV?.Trim();
        if (!ValidCode(normalized, 6)) throw new BusinessException(ErrorMessagesCode.Common.InvalidInput);
        return normalized;
    }

    private static bool Fits(string? value, int max) => value is null || value.Trim().Length <= max;

    private string Actor() => context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, BHXHConstants.ActorMaxLength);

    private DateTime Now() =>
        TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).DateTime;
}
