using HrmsApi.Constants;
using HrmsApi.Dto.NhanVienNghiPhep;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.NhanVienNghiPhep;

public sealed record NghiPhepTimeRange(DateTime TuNgay, DateTime DenNgay)
{
    public DateTime DenNgayExclusive => DenNgay.AddDays(1);
}

public static class NghiPhepTimeRangeResolver
{
    public static NghiPhepTimeMode ResolveMode(ThongKeNghiPhepInput input) =>
        input.Mode ?? (input.Thang.HasValue ? NghiPhepTimeMode.Thang
            : input.Nam.HasValue ? NghiPhepTimeMode.Nam : NghiPhepTimeMode.Ngay);

    public static NghiPhepTimeRange Resolve(ThongKeNghiPhepInput input, DateTime today)
    {
        const string invalid = NghiPhepConstants.InvalidDateRange;
        var mode = ResolveMode(input);
        Require(Enum.IsDefined(mode), ErrorMessagesCode.Common.InvalidInput);
        if (input.TuNgay.HasValue || input.DenNgay.HasValue)
        {
            Require(mode is NghiPhepTimeMode.Ngay or NghiPhepTimeMode.KhoangThoiGian
                && input.TuNgay.HasValue && input.DenNgay.HasValue
                && input.Ngay == null && input.Thang == null && input.Nam == null, invalid);
            return Validate(input.TuNgay!.Value.Date, input.DenNgay!.Value.Date);
        }
        Require(mode != NghiPhepTimeMode.KhoangThoiGian, invalid);
        DateTime from;
        DateTime to;
        switch (mode)
        {
            case NghiPhepTimeMode.Ngay:
                Require(input.Thang == null && input.Nam == null, invalid);
                from = (input.Ngay ?? today).Date;
                to = from;
                break;
            case NghiPhepTimeMode.Tuan:
                Require(input.Thang == null && input.Nam == null, invalid);
                var anchor = (input.Ngay ?? today).Date;
                Validate(anchor, anchor);
                from = anchor.AddDays(-(((int)anchor.DayOfWeek + 6) % 7));
                to = from.AddDays(6);
                break;
            case NghiPhepTimeMode.Thang:
                Require(input.Ngay == null, invalid);
                int year = input.Nam ?? today.Year;
                int month = input.Thang ?? today.Month;
                Require(year is >= 1753 and <= 9998 && month is >= 1 and <= 12, invalid);
                from = new(year, month, 1);
                to = new(year, month, DateTime.DaysInMonth(year, month));
                break;
            case NghiPhepTimeMode.Nam:
                Require(input.Ngay == null && input.Thang == null, invalid);
                int selectedYear = input.Nam ?? today.Year;
                Require(selectedYear is >= 1753 and <= 9998, invalid);
                from = new(selectedYear, 1, 1);
                to = new(selectedYear, 12, 31);
                break;
            default:
                throw new HrmsApi.Common.BusinessException(ErrorMessagesCode.Common.InvalidInput);
        }
        return Validate(from, to);
    }

    public static NghiPhepTimeRange Validate(DateTime from, DateTime to)
    {
        Require(from >= new DateTime(1753, 1, 1) && to <= new DateTime(9998, 12, 31)
            && from <= to, NghiPhepConstants.InvalidDateRange);
        return new(from.Date, to.Date);
    }
}
