using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Common;

public static class AdministrativeMonthPlanner
{
    public static List<AdministrativeCandidate> Plan(int month, int year, DateTime today, string activeStatus,
        IEnumerable<AdministrativeEmployeeRow> employees, IEnumerable<CaLamViecDto> shifts,
        IReadOnlyList<AdministrativeHolidayRow> holidays, IReadOnlyList<PhanCongCaDto> existing)
    {
        var start = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Unspecified);
        var end = start.AddMonths(1);
        var catalog = shifts.Where(c => c.IsActive && c.LoaiHinhLamViec.Trim() == XepCaConstants.AdministrativeWorkType
            && c.KyHieuCa.Trim() == LichHanhChinhConstants.ShiftSymbol)
            .OrderBy(c => c.MaBoPhan == null ? 1 : 0).ThenBy(c => c.MaCa, StringComparer.OrdinalIgnoreCase).ToList();
        var shiftsByDepartment = new Dictionary<string, CaLamViecDto?>(StringComparer.OrdinalIgnoreCase);
        var schedulesByEmployee = existing.Where(s => s.TrangThai.Trim() != XepCaConstants.Cancelled)
            .ToLookup(s => s.MaNhanVien.Trim(), StringComparer.OrdinalIgnoreCase);
        var holidayDates = Enumerable.Range(0, (end - start).Days).Select(day => start.AddDays(day))
            .Where(date => holidays.Any(h => date >= h.TuNgay && date <= h.DenNgay)).ToHashSet();
        var result = new List<AdministrativeCandidate>();
        foreach (var employee in employees.GroupBy(e => e.MaNhanVien.Trim(), StringComparer.OrdinalIgnoreCase)
            .Select(g => g.OrderByDescending(e => e.JobId).First()))
        {
            if (employee.TrangThaiNhanVien.Trim() != activeStatus
                || employee.NgayNghiViec <= today.Date) continue;
            var department = employee.MaBoPhan.Trim();
            if (!shiftsByDepartment.TryGetValue(department, out var shift))
            {
                shift = catalog.FirstOrDefault(c => c.MaBoPhan == null
                    || string.Equals(c.MaBoPhan.Trim(), department, StringComparison.OrdinalIgnoreCase));
                shiftsByDepartment.Add(department, shift);
            }
            if (shift == null) continue;
            var schedules = schedulesByEmployee[employee.MaNhanVien.Trim()];
            var assignedDates = schedules.Select(s => s.NgayLamViec.Date).ToHashSet();
            for (var date = start; date < end; date = date.AddDays(1))
            {
                if (date.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday) continue;
                var row = new PhanCongCaDto
                {
                    NgayLamViec = date,
                    MaNhanVien = employee.MaNhanVien.Trim(),
                    MaBoPhan = department,
                    MaChucVu = employee.MaChucVu,
                    MaCa = shift.MaCa.Trim(),
                    ToanCa = true,
                    MaLoaiNghiPhep = holidayDates.Contains(date) ? LichHanhChinhConstants.HolidayLeave : null,
                    GioCongChuan = XepCaConstants.StandardWorkHours,
                    HeSoCa = XepCaConstants.DefaultShiftFactor,
                    IsLocked = true,
                    TrangThai = XepCaConstants.Assigned,
                    NguonPhanCong = XepCaConstants.AdministrativeSource
                };
                var candidate = new AdministrativeCandidate { Schedule = row };
                if (!shift.GioBatDau.HasValue || !shift.GioKetThuc.HasValue
                    || shift.GioBatDau < TimeSpan.Zero || shift.GioBatDau >= TimeSpan.FromDays(1)
                    || shift.GioKetThuc < TimeSpan.Zero || shift.GioKetThuc >= TimeSpan.FromDays(1))
                    candidate.Message = LichHanhChinhConstants.InvalidTime;
                else
                {
                    // SQL datetime2(0) stores wall-clock time, without timezone conversion.
                    row.ThoiGianBatDau = date.AddSeconds(Math.Truncate(shift.GioBatDau.Value.TotalSeconds));
                    row.ThoiGianKetThuc = date.AddDays(shift.QuaNgay ? 1 : 0).AddSeconds(Math.Truncate(shift.GioKetThuc.Value.TotalSeconds));
                    if (row.ThoiGianKetThuc < row.ThoiGianBatDau || row.ThoiGianKetThuc - row.ThoiGianBatDau > TimeSpan.FromDays(1))
                        candidate.Message = LichHanhChinhConstants.InvalidTime;
                    else if (assignedDates.Contains(date))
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
