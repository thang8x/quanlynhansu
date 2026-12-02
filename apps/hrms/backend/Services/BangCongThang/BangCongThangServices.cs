using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BangCongThang;
using HrmsApi.Repositories.BangCongThang;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BangCongThang;

public sealed class BangCongThangServices(
    IBangCongThangData data, IHttpContextAccessor context,
    ILogger<BangCongThangServices> logger, TimeProvider? timeProvider = null) : IBangCongThangServices
{
    public async Task<ActionResults<List<BangCongThangDto>>> GetListAsync(
        int? thang = null, int? nam = null, string? maBoPhan = null,
        long? kyChamCongId = null, string? maNhanVien = null, CancellationToken cancellationToken = default)
    {
        try
        {
            context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, KyChamCongConstants.ActorMaxLength);
            var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone);
            // Month and year default independently for callers without an explicit period ID.
            var selectedMonth = thang ?? (kyChamCongId is null ? now.Month : (int?)null);
            var selectedYear = nam ?? (kyChamCongId is null ? now.Year : (int?)null);
            Require(kyChamCongId is null or > 0
                && selectedMonth is null or (>= KyChamCongConstants.MinMonth and <= KyChamCongConstants.MaxMonth)
                && selectedYear is null or (>= KyChamCongConstants.MinYear and <= KyChamCongConstants.MaxYear),
                ErrorMessagesCode.Common.InvalidInput);

            maBoPhan = string.IsNullOrWhiteSpace(maBoPhan) ? null : maBoPhan.Trim().ToUpperInvariant();
            Require(maBoPhan == null || ValidCode(maBoPhan, 2), ErrorMessagesCode.Common.InvalidInput);

            maNhanVien = maNhanVien?.Trim();
            Require(maNhanVien is null || ValidCode(maNhanVien, 6), ErrorMessagesCode.Common.InvalidInput);

            return Success(await data.GetListAsync(selectedMonth, selectedYear, maBoPhan,
                kyChamCongId, maNhanVien, cancellationToken));
        }
        catch (BusinessException ex)
        {
            return Failure<List<BangCongThangDto>>(ex.Message);
        }
        catch (OperationCanceledException)
        {
            return Failure<List<BangCongThangDto>>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "BangCongThang query failed.");
            return Failure<List<BangCongThangDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
