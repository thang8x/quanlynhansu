using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Repositories.BangTongHopNgay;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.BangTongHopNgay;

public sealed class BangChamCongExcelService(
    IBangTongHopNgayData data, IBangChamCongExcelData holidays,
    IHttpContextAccessor context, TimeProvider? timeProvider = null) : IBangChamCongExcelService
{
    public async Task<BangChamCongExcelFile> ExportAsync(int thang, int nam,
        string? maBoPhan = null, string? maNhanVien = null, CancellationToken cancellationToken = default)
    {
        context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, KyChamCongConstants.ActorMaxLength);
        Require(thang is >= 1 and <= 12 && nam is >= 1 and <= 9999, ErrorMessagesCode.Common.InvalidInput);
        maBoPhan = Normalize(maBoPhan);
        maNhanVien = Normalize(maNhanVien);
        Require((maBoPhan == null || ValidCode(maBoPhan, 2))
            && (maNhanVien == null || ValidCode(maNhanVien, 6)), ErrorMessagesCode.Common.InvalidInput);

        cancellationToken.ThrowIfCancellationRequested();
        var firstDay = new DateTime(nam, thang, 1);
        var lastDay = new DateTime(nam, thang, DateTime.DaysInMonth(nam, thang));
        var rows = await data.GetListAsync(thang, nam, maBoPhan, maNhanVien);
        var ngayLe = await holidays.GetNgayLeAsync(firstDay, lastDay);
        cancellationToken.ThrowIfCancellationRequested();

        // The requested grid has calendar days 1..n. Reject a different payroll period
        // instead of silently dropping out-of-month attendance or overstating its totals.
        Require(!rows.Any(r => r.NgayChamCong.HasValue
            && (r.NgayChamCong.Value.Date < firstDay || r.NgayChamCong.Value.Date > lastDay)),
            "BANG_CHAM_CONG_NON_CALENDAR_PERIOD");

        var today = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
            (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).Date;
        return new(BangChamCongExcelWriter.Create(thang, nam, rows, ngayLe, today, cancellationToken),
            $"BangChamCong_{nam:D4}_{thang:D2}.xlsx");
    }

    private static string? Normalize(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToUpperInvariant();
}
