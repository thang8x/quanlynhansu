using HrmsApi.Constants;
using HrmsApi.Common;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Services.XepCa;

public static partial class WeeklyRotationPlanner
{
    // SQL datetime stores the local schedule clock, not a UTC instant.
    // Compute once per day/shift and reuse in both matching and repair.
    private static void GetShiftTimes(DateTime ngayLamViec, CaLamViecDto shift,
        out DateTime thoiGianBatDau, out DateTime thoiGianKetThuc)
    {
        if (!shift.GioBatDau.HasValue)
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
        }
        if (!shift.GioKetThuc.HasValue)
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
        }

        var gioBatDau = shift.GioBatDau.Value;
        var gioKetThuc = shift.GioKetThuc.Value;
        if (gioBatDau < TimeSpan.Zero)
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
        }
        if (gioBatDau >= TimeSpan.FromDays(1))
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
        }
        if (gioKetThuc < TimeSpan.Zero)
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
        }
        if (gioKetThuc >= TimeSpan.FromDays(1))
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
        }

        var ngay = DateTime.SpecifyKind(ngayLamViec.Date, DateTimeKind.Unspecified);
        thoiGianBatDau = ngay.Add(gioBatDau);
        thoiGianKetThuc = ngay.Add(gioKetThuc);

        if (gioKetThuc < gioBatDau)
        {
            thoiGianKetThuc = thoiGianKetThuc.AddDays(1);
        }
        else if (gioKetThuc == gioBatDau)
        {
            if (!shift.QuaNgay)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidShiftTime);
            }
            thoiGianKetThuc = thoiGianKetThuc.AddDays(1);
        }
    }
}

