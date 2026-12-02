using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BangTongHopNgay;
using HrmsApi.Repositories.BangTongHopNgay;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BangTongHopNgay;

public sealed class BangTongHopNgayServices(
    IBangTongHopNgayData data, IHttpContextAccessor context,
    ILogger<BangTongHopNgayServices> logger, TimeProvider? timeProvider = null) : IBangTongHopNgayServices
{
    public async Task<ActionResults<List<BangTongHopNgayDto>>> GetListAsync(
        int? thang = null, int? nam = null, string? maBoPhan = null, string? maNhanVien = null)
    {
        try
        {
            context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, KyChamCongConstants.ActorMaxLength);
            var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone);
            int selectedMonth = thang ?? now.Month;
            int selectedYear = nam ?? now.Year;
            Require(selectedMonth is >= KyChamCongConstants.MinMonth and <= KyChamCongConstants.MaxMonth
                && selectedYear is >= KyChamCongConstants.MinYear and <= KyChamCongConstants.MaxYear,
                ErrorMessagesCode.Common.InvalidInput);

            maBoPhan = NormalizeCode(maBoPhan);
            maNhanVien = NormalizeCode(maNhanVien);
            Require((maBoPhan == null || ValidCode(maBoPhan, 2))
                && (maNhanVien == null || ValidCode(maNhanVien, 6)), ErrorMessagesCode.Common.InvalidInput);

            return Success(await data.GetListAsync(selectedMonth, selectedYear, maBoPhan, maNhanVien));
        }
        catch (BusinessException ex)
        {
            return Failure<List<BangTongHopNgayDto>>(ex.Message);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "BangTongHopNgay query failed.");
            return Failure<List<BangTongHopNgayDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    private static string? NormalizeCode(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToUpperInvariant();
}
