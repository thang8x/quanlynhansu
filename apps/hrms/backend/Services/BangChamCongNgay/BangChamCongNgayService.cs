using System.Data.SqlTypes;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BangChamCongNgay;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BangChamCongNgay;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BangChamCongNgay;

public sealed class BangChamCongNgayService(BangChamCongNgayData data, IUnitOfWorks uow,
    IHttpContextAccessor context, ILogger<BangChamCongNgayService> logger)
{
    private const string NotFound = "BANG_CHAM_CONG_NGAY_NOT_FOUND";
    private const string Locked = "BANG_CHAM_CONG_NGAY_LOCKED";
    private const string PeriodNotEditable = "BANG_CHAM_CONG_NGAY_PERIOD_NOT_EDITABLE";
    private const string InvalidTimeRange = "BANG_CHAM_CONG_NGAY_INVALID_TIME_RANGE";

    public Task<ActionResults<BangChamCongNgayDto>> GetDetailAsync(long id, CancellationToken ct) =>
        Execute(async () =>
        {
            Require(id > 0, ErrorMessagesCode.Common.InvalidInput);
            return await data.GetDetailAsync(id, ct) ?? throw new BusinessException(NotFound);
        });

    public Task<ActionResults<BangChamCongNgayPage>> GetPageAsync(BangChamCongNgayFilterInput input,
        CancellationToken ct) =>
        Execute(async () =>
        {
            var maNhanVien = input.MaNhanVien?.Trim();
            var maBoPhan = input.MaBoPhan?.Trim();
            Require(input.KyChamCongId is null or > 0
                && (maNhanVien == null || ValidCode(maNhanVien, 6))
                && (maBoPhan == null || ValidCode(maBoPhan, 2))
                && (input.KyChamCongId.HasValue || maNhanVien != null || input.NgayChamCong.HasValue || maBoPhan != null)
                && input.PageIndex >= PagingConstants.FirstPage
                && input.PageSize is >= 1 and <= PagingConstants.MaxPageSize,
                ErrorMessagesCode.Common.InvalidInput);

            return await data.GetPageAsync(input, maNhanVien, maBoPhan, ct);
        });

    public Task<ActionResults<ChamCongNgayViewPage>> GetViewPageAsync(ChamCongNgayFilterInput input,
        CancellationToken ct) =>
        Execute(() =>
        {
            var maBoPhan = input.MaBoPhan?.Trim();
            var trangThaiCong = input.TrangThaiCong?.Trim();
            Require(input.KyChamCongId is null or > 0
                && (maBoPhan is null || ValidCode(maBoPhan, 2))
                && (trangThaiCong is null || ValidCode(trangThaiCong, 20))
                && (input.TuNgay is null || input.DenNgay is null || input.TuNgay <= input.DenNgay)
                && input.PageIndex >= PagingConstants.FirstPage
                && input.PageSize is >= 1 and <= PagingConstants.MaxPageSize,
                ErrorMessagesCode.Common.InvalidInput);

            return data.GetViewPageAsync(input, maBoPhan, trangThaiCong, ct);
        });

    public Task<ActionResults<BangChamCongNgayDto>> UpdateAsync(long id, BangChamCongNgayUpdateInput input,
        CancellationToken ct) =>
        Execute(async () =>
        {
            var hasChanges = input.NgayGioVaoThucTe.HasValue || input.NgayGioRaThucTe.HasValue
                || input.SoPhutVaoTre.HasValue || input.SoPhutVeSom.HasValue
                || input.SoPhutLamViec.HasValue || input.SoPhutTangCa.HasValue || input.SoPhutQuaDem.HasValue;

            Require(id > 0 && hasChanges
                && FitsSqlDateTime(input.NgayGioVaoThucTe.Value)
                && FitsSqlDateTime(input.NgayGioRaThucTe.Value)
                && input.SoPhutVaoTre is null or >= 0
                && input.SoPhutVeSom is null or >= 0
                && input.SoPhutLamViec is null or >= 0
                && input.SoPhutTangCa is null or >= 0
                && input.SoPhutQuaDem is null or >= 0,
                ErrorMessagesCode.Common.InvalidInput);

            var actor = context.RequireCurrentUserName(TinhChamCongConstants.Forbidden);
            ct.ThrowIfCancellationRequested();
            return await uow.TransactionAsync(async () =>
                await data.UpdateAsync(id, input, actor, uow, ct) ?? throw new BusinessException(Locked));
        });

    private static bool FitsSqlDateTime(DateTime? value) =>
        value is null || value >= SqlDateTime.MinValue.Value && value <= SqlDateTime.MaxValue.Value;

    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try
        {
            return Success(await action());
        }
        catch (BusinessException ex)
        {
            return Failure<T>(ex.Message);
        }
        catch (SqlException ex) when (ex.Number is 52361 or 52362)
        {
            return Failure<T>(ex.Number == 52361 ? NotFound : PeriodNotEditable);
        }
        catch (SqlException ex) when (ex.Number == 52363)
        {
            return Failure<T>(InvalidTimeRange);
        }
        catch (OperationCanceledException)
        {
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (SqlException ex) when (ex.Number == -2)
        {
            logger.LogWarning(ex, "Daily attendance request timed out.");
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Daily attendance request failed.");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
