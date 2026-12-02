using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DoiSoat;
using HrmsApi.Repositories.DoiSoatCong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.DoiSoat;

public sealed class DoiSoatServices(IDoiSoatCongData doiSoatCongData,
    IHttpContextAccessor context, ILogger<DoiSoatServices> logger) : IDoiSoatServices
{
    public async Task<DuLieuChuanBiDoiSoat> GetDuLieuChuanBiDoiSoatAsync(int month, int thang, CancellationToken ct)
    {
        var result = await doiSoatCongData.GetDuLieuChuanBiDoiSoatAsync(month, thang, ct);
        return result;
    }

    public Task<ActionResults<TaoKyDoiSoatCongResult>> TaoKyDoiSoatCongAsync(string maBoPhan, int thang, int nam, CancellationToken ct) =>
        ExecuteAsync(async () =>
        {
            var department = maBoPhan?.Trim();
            Require(ValidCode(department, 2) && thang is >= 1 and <= 12 && nam is >= 1 and <= 9999,
                ErrorMessagesCode.Common.InvalidInput);

            var result = await doiSoatCongData.TaoKyDoiSoatCongAsync(department!, thang, nam, ct);
            return new ActionResults<TaoKyDoiSoatCongResult>
            {
                IsResults = result.Result == 0,
                Message = result.Msg,
                Data = result
            };
        }, nameof(TaoKyDoiSoatCongAsync), ct);

    public Task<ActionResults<KiemTraCongRunResult>> KiemTraCongTheoKyAsync(long kyChamCongId,
        string maTinhTrangNghiPhepDuyet, string? trangThaiKyBiChan, bool choPhepDuLieuCu, CancellationToken ct) =>
        ExecuteAsync(async () =>
        {
            ValidateId(kyChamCongId);
            var leaveStatus = maTinhTrangNghiPhepDuyet?.Trim();
            Require(ValidCode(leaveStatus, 1), ErrorMessagesCode.Common.InvalidInput);
            var blockedStatuses = NormalizeCode(trangThaiKyBiChan, 20);
            var actor = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);

            var result = await doiSoatCongData.KiemTraCongTheoKyAsync(
                kyChamCongId, actor, leaveStatus!, blockedStatuses, choPhepDuLieuCu, ct);
            return new ActionResults<KiemTraCongRunResult>
            {
                // Mã 1 xác nhận procedure đã lưu kết quả. Điều kiện chốt được đánh giá riêng.
                IsResults = result.Result == 1,
                Message = result.Msg,
                Data = result
            };
        }, nameof(KiemTraCongTheoKyAsync), ct);

    public Task<ActionResults<KiemTraChotCongDto>> GetKiemTraChotCongAsync(long kyChamCongId, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidateId(kyChamCongId);
            var actor = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);
            return doiSoatCongData.GetKiemTraChotCongAsync(kyChamCongId, actor, ct);
        }, nameof(GetKiemTraChotCongAsync), ct);

    public Task<ActionResults<KiemTraCongResult>> GetKetQuaKiemTraCongAsync(long kyChamCongId, DoiSoatPageInput input, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidateId(kyChamCongId);
            ValidatePage(input);
            return doiSoatCongData.GetKetQuaKiemTraCongAsync(kyChamCongId, input, ct);
        }, nameof(GetKetQuaKiemTraCongAsync), ct);

    /// <summary>
    /// Returns a read-only preview of overlapping non-cancelled timed assignments. It does not create a reconciliation run,
    /// persist issues, or qualify as a close-period check.
    /// </summary>
    public Task<ActionResults<List<PhanCongChongCheoDto>>> GetPhanCongChongCheoAsync(long kyChamCongId, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidateId(kyChamCongId);
            return doiSoatCongData.GetPhanCongChongCheoAsync(kyChamCongId, ct);
        }, nameof(GetPhanCongChongCheoAsync), ct);

    public Task<ActionResults<List<DoiSoatRuleDto>>> GetRulesAsync(bool? kichHoat, CancellationToken ct) =>
        ReadAsync(() => doiSoatCongData.GetRulesAsync(kichHoat, ct), nameof(GetRulesAsync), ct);

    public Task<ActionResults<DoiSoatPage<DoiSoatRunDto>>> GetRunsAsync(DoiSoatRunFilter input, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidatePage(input);
            Require(input.KyChamCongId is null or > 0, ErrorMessagesCode.Common.InvalidInput);
            input.MaBoPhan = NormalizeCode(input.MaBoPhan, 2);
            input.PhamVi = NormalizeCode(input.PhamVi, 15);
            input.TrangThai = NormalizeCode(input.TrangThai, 20);
            return doiSoatCongData.GetRunsAsync(input, ct);
        }, nameof(GetRunsAsync), ct);

    public Task<ActionResults<DoiSoatRunDetail>> GetRunAsync(long id, CancellationToken ct) =>
        ReadAsync(async () =>
        {
            ValidateId(id);
            return await doiSoatCongData.GetRunAsync(id, ct) ?? throw new BusinessException("DSC_RUN_NOT_FOUND");
        }, nameof(GetRunAsync), ct);

    public Task<ActionResults<DoiSoatPage<DoiSoatIssueDto>>> GetIssuesAsync(long id, DoiSoatIssueFilter input, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidateId(id);
            ValidatePage(input);
            Require(!(input.TuNgay > input.DenNgay), ErrorMessagesCode.Common.InvalidInput);
            input.MaNhanVien = NormalizeCode(input.MaNhanVien, 6);
            input.MaBoPhan = NormalizeCode(input.MaBoPhan, 2);
            input.MaQuyTac = NormalizeCode(input.MaQuyTac, 20);
            input.TrangThai = NormalizeCode(input.TrangThai, 20);
            input.MucDo = NormalizeCode(input.MucDo, 15);
            return doiSoatCongData.GetIssuesAsync(id, input, ct);
        }, nameof(GetIssuesAsync), ct);

    public Task<ActionResults<DoiSoatPage<DoiSoatExceptionDto>>> GetExceptionsAsync(long id, DoiSoatPageInput input, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidateId(id);
            ValidatePage(input);
            return doiSoatCongData.GetExceptionsAsync(id, input, ct);
        }, nameof(GetExceptionsAsync), ct);

    public Task<ActionResults<DoiSoatPage<DoiSoatAuditDto>>> GetHistoryAsync(long id, DoiSoatPageInput input, CancellationToken ct) =>
        ReadAsync(() =>
        {
            ValidateId(id);
            ValidatePage(input);
            return doiSoatCongData.GetHistoryAsync(id, input, ct);
        }, nameof(GetHistoryAsync), ct);

    private static void ValidateId(long id) => Require(id > 0, ErrorMessagesCode.Common.InvalidInput);

    private static void ValidatePage(DoiSoatPageInput input) =>
        Require(input.PageIndex >= PagingConstants.FirstPage && input.PageSize is > 0 and <= PagingConstants.MaxPageSize,
            ErrorMessagesCode.Common.InvalidInput);

    private static string? NormalizeCode(string? code, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(code)) return null;
        code = code.Trim();
        Require(ValidCode(code, maxLength), ErrorMessagesCode.Common.InvalidInput);
        return code;
    }

    private Task<ActionResults<T>> ReadAsync<T>(Func<Task<T>> read, string operation, CancellationToken ct) =>
        ExecuteAsync(async () => Success(await read()), operation, ct);

    private async Task<ActionResults<T>> ExecuteAsync<T>(Func<Task<ActionResults<T>>> execute, string operation, CancellationToken ct)
    {
        try
        {
            var principal = context.HttpContext?.User;
            // These operations require organization-wide access. A department argument does not grant access to it.
            Require(principal?.Identity?.IsAuthenticated == true
                && (principal.IsInRole(PermissionConstants.POLICY_ADMIN)
                    || principal.IsInRole(PermissionConstants.POLICY_HR_STAFF)),
                ErrorMessagesCode.Authorization.AccessDenied);
            ct.ThrowIfCancellationRequested();
            return await execute();
        }
        catch (BusinessException ex)
        {
            return Failure<T>(ex.Message);
        }
        catch (OperationCanceledException)
        {
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (SqlException ex) when (ex.Number == -2)
        {
            logger.LogWarning("Reconciliation operation {Operation} timed out.", operation);
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Reconciliation operation {Operation} failed.", operation);
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
