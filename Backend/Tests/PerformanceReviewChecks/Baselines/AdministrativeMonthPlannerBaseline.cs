using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;

namespace PerformanceReview.Baselines;

public static class AdministrativeMonthPlannerBaseline
{
    public static List<AdministrativeCandidate> Plan(int month, int year, DateTime today, string activeStatus,
        IEnumerable<AdministrativeEmployeeRow> employees, IEnumerable<CaLamViecDto> shifts,
        IReadOnlyList<AdministrativeHolidayRow> holidays, IReadOnlyList<PhanCongCaDto> existing)
    {
        var start = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Unspecified);
        var end = start.AddMonths(1);
        var catalog = shifts.Where(c => c.IsActive && c.LoaiHinhLamViec.Trim() == "1"
            && c.KyHieuCa.Trim() == LichHanhChinhConstants.ShiftSymbol).ToList();
        var result = new List<AdministrativeCandidate>();
        foreach (var employee in employees.GroupBy(e => e.MaNhanVien.Trim(), StringComparer.OrdinalIgnoreCase)
            .Select(g => g.OrderByDescending(e => e.JobId).First()))
        {
            if (employee.TrangThaiNhanVien.Trim() != activeStatus
                || employee.NgayNghiViec <= today.Date) continue;
            var department = employee.MaBoPhan.Trim();
            var shift = catalog.Where(c => c.MaBoPhan == null || string.Equals(c.MaBoPhan.Trim(), department, StringComparison.OrdinalIgnoreCase))
                .OrderBy(c => c.MaBoPhan == null ? 1 : 0).ThenBy(c => c.MaCa, StringComparer.OrdinalIgnoreCase).FirstOrDefault();
            if (shift == null) continue;
            var schedules = existing.Where(s => string.Equals(s.MaNhanVien.Trim(), employee.MaNhanVien.Trim(), StringComparison.OrdinalIgnoreCase)
                && s.TrangThai.Trim() != "5").ToList();
            for (var date = start; date < end; date = date.AddDays(1))
            {
                if (date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday) continue;
                var row = new PhanCongCaDto { NgayLamViec=date, MaNhanVien=employee.MaNhanVien.Trim(),
                    MaBoPhan=department, MaChucVu=employee.MaChucVu, MaCa=shift.MaCa.Trim(),
                    ToanCa=true, MaLoaiNghiPhep=holidays.Any(h => date >= h.TuNgay && date <= h.DenNgay) ? LichHanhChinhConstants.HolidayLeave : null,
                    GioCongChuan=8m, HeSoCa=1m, IsLocked=true, TrangThai="2", NguonPhanCong="2" };
                var candidate = new AdministrativeCandidate { Schedule=row };
                if (!shift.GioBatDau.HasValue || !shift.GioKetThuc.HasValue
                    || shift.GioBatDau < TimeSpan.Zero || shift.GioBatDau >= TimeSpan.FromDays(1)
                    || shift.GioKetThuc < TimeSpan.Zero || shift.GioKetThuc >= TimeSpan.FromDays(1))
                    candidate.Message = LichHanhChinhConstants.InvalidTime;
                else
                {
                    // SQL datetime2(0) stores wall-clock time, without timezone conversion.
                    row.ThoiGianBatDau = date.AddSeconds(Math.Truncate(shift.GioBatDau.Value.TotalSeconds));
                    row.ThoiGianKetThuc = date.AddDays(shift.QuaNgay ? 1 : 0).AddSeconds(Math.Truncate(shift.GioKetThuc.Value.TotalSeconds));
                    if (row.ThoiGianKetThuc < row.ThoiGianBatDau || row.ThoiGianKetThuc-row.ThoiGianBatDau > TimeSpan.FromDays(1))
                        candidate.Message = LichHanhChinhConstants.InvalidTime;
                    else if (schedules.Any(s => s.NgayLamViec.Date == date))
                        candidate.Message = LichHanhChinhConstants.Duplicate;
                    else if (schedules.Any(s => s.ThoiGianKetThuc > s.ThoiGianBatDau
                        && s.ThoiGianBatDau < row.ThoiGianKetThuc && s.ThoiGianKetThuc > row.ThoiGianBatDau))
                        candidate.Message = LichHanhChinhConstants.Overlap;
                }
                result.Add(candidate);
            }
        }
        return result.OrderBy(r => r.Schedule.NgayLamViec).ThenBy(r => r.Schedule.MaBoPhan).ThenBy(r => r.Schedule.MaNhanVien).ToList();
    }
}
