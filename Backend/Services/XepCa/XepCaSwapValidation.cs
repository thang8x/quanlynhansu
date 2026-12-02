using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    private static bool SameSwapCode(string? left, string? right)
    {
        return string.Equals(left?.Trim(), right?.Trim(), StringComparison.OrdinalIgnoreCase);
    }

    private static void ValidateSwapVersion(SwapScheduleRow row, DateTime? expected)
    {
        if (expected.HasValue && row.UpdatedAt != expected.Value)
        {
            throw new BusinessException(DoiCaConstants.ConcurrentModification);
        }
    }

    private static void ValidateSwapPair(SwapScheduleRow a, SwapScheduleRow b)
    {
        if (SameSwapCode(a.MaNhanVien, b.MaNhanVien))
        {
            throw new BusinessException(DoiCaConstants.SameEmployee);
        }
        if (SameSwapCode(a.TrangThai, DoiCaConstants.Cancelled) || SameSwapCode(b.TrangThai, DoiCaConstants.Cancelled))
        {
            throw new BusinessException(DoiCaConstants.CancelledShift);
        }
        if (a.NgayLamViec.Date == b.NgayLamViec.Date && SameSwapCode(a.MaCa, b.MaCa))
        {
            throw new BusinessException(DoiCaConstants.SameDateSameShift);
        }
        ValidateSwapSource(a);
        ValidateSwapSource(b);
        ValidateSwapShiftDepartment(a, b);
        ValidateSwapShiftDepartment(b, a);
    }

    private static void ValidateSwapSource(SwapScheduleRow row)
    {
        if (IsSwapLeave(row))
        {
            throw new BusinessException(DoiCaConstants.LeaveConflict);
        }
        if (row.ToanCa != true)
        {
            throw new BusinessException(DoiCaConstants.HalfShift);
        }
        if (!string.IsNullOrWhiteSpace(row.MaNhanVienThaThe))
        {
            throw new BusinessException(DoiCaConstants.ReplacementUnsupported);
        }
        if (!IsSwapWorking(row))
        {
            throw new BusinessException(DoiCaConstants.InvalidSchedule);
        }
        if (row.NgayLamViec.Year < 1753 || row.NgayLamViec.Year >= 9999)
        {
            throw new BusinessException(DoiCaConstants.InvalidSchedule);
        }
    }

    private static void ValidateSwapShiftDepartment(SwapScheduleRow recipient, SwapScheduleRow slot)
    {
        if (!string.IsNullOrWhiteSpace(slot.MaBoPhanCa) && !SameSwapCode(recipient.MaBoPhan, slot.MaBoPhanCa))
        {
            throw new BusinessException(DoiCaConstants.InvalidSchedule);
        }
    }

    private static bool IsSwapLeave(SwapScheduleRow row)
    {
        if (row.MaLoaiNghiPhep != null)
        {
            return true;
        }
        if (SameSwapCode(row.LoaiCa, DoiCaConstants.Off) || SameSwapCode(row.LoaiCa, DoiCaConstants.Leave))
        {
            return true;
        }
        return SameSwapCode(row.MaBoPhanCa, DoiCaConstants.LeaveDepartment);
    }

    private static bool IsSwapWorking(SwapScheduleRow row)
    {
        if (row.CaIsActive != true || IsSwapLeave(row) || row.GioCongChuan <= 0)
        {
            return false;
        }
        if (row.ThoiGianKetThuc <= row.ThoiGianBatDau)
        {
            return false;
        }
        if (SameSwapCode(row.TrangThai, DoiCaConstants.Assigned)
            || SameSwapCode(row.TrangThai, DoiCaConstants.Confirmed)
            || SameSwapCode(row.TrangThai, DoiCaConstants.LockedStatus))
        {
            return true;
        }
        return false;
    }

    private static SwapScheduleRow BuildSwapCandidate(SwapScheduleRow employee, SwapScheduleRow slot)
    {
        return new SwapScheduleRow
        {
            Id = employee.Id,
            MaNhanVien = employee.MaNhanVien,
            MaBoPhan = employee.MaBoPhan,
            MaChucVu = employee.MaChucVu,
            IsLocked = employee.IsLocked,
            TrangThai = employee.TrangThai,
            MaNhanVienThaThe = employee.MaNhanVienThaThe,
            MaLoaiNghiPhep = employee.MaLoaiNghiPhep,
            NgayLamViec = slot.NgayLamViec,
            MaCa = slot.MaCa,
            ThoiGianBatDau = slot.ThoiGianBatDau,
            ThoiGianKetThuc = slot.ThoiGianKetThuc,
            GioCongChuan = slot.GioCongChuan,
            HeSoCa = slot.HeSoCa,
            ToanCa = slot.ToanCa,
            LoaiCa = slot.LoaiCa,
            MaBoPhanCa = slot.MaBoPhanCa,
            CaIsActive = slot.CaIsActive,
            GhiChu = slot.GhiChu,
            NguonPhanCong = DoiCaConstants.Source
        };
    }

    private static PhanCongCaDto ToSwapUpdate(SwapScheduleRow row)
    {
        return new PhanCongCaDto
        {
            Id = row.Id,
            MaNhanVien = row.MaNhanVien,
            NgayLamViec = row.NgayLamViec,
            MaCa = row.MaCa,
            ThoiGianBatDau = row.ThoiGianBatDau,
            ThoiGianKetThuc = row.ThoiGianKetThuc,
            GioCongChuan = row.GioCongChuan,
            HeSoCa = row.HeSoCa,
            ToanCa = row.ToanCa == true,
            NguonPhanCong = "S",
            GhiChu = row.GhiChu
        };
    }

    private static List<SwapScheduleRow> BuildSwapSimulation(List<SwapScheduleRow> current, SwapScheduleRow a, SwapScheduleRow b)
    {
        var after = new List<SwapScheduleRow>();
        foreach (var row in current)
        {
            if (row.Id == a.Id || row.Id == b.Id)
            {
                continue;
            }
            after.Add(row);
        }
        after.Add(a);
        after.Add(b);
        return after;
    }

    private static void ValidateSwapLeaveDates(SwapScheduleRow received, List<SwapLeaveRow> leaves)
    {
        foreach (var leave in leaves)
        {
            if (!SameSwapCode(leave.MaNhanVien, received.MaNhanVien))
            {
                continue;
            }
            // Existing leave module has no confirmed cancelled-status convention: consider all rows.
            if (leave.TuNgay.Date <= received.NgayLamViec.Date && leave.DenNgay.Date >= received.NgayLamViec.Date)
            {
                throw new BusinessException(DoiCaConstants.LeaveConflict);
            }
            if (leave.TuNgay < received.ThoiGianKetThuc && leave.DenNgay > received.ThoiGianBatDau)
            {
                throw new BusinessException(DoiCaConstants.LeaveConflict);
            }
        }
    }

    private static void ValidateSwapOverlap(SwapScheduleRow candidate, List<SwapScheduleRow> after)
    {
        foreach (var other in after)
        {
            if (other.Id == candidate.Id || !SameSwapCode(other.MaNhanVien, candidate.MaNhanVien))
            {
                continue;
            }
            if (SameSwapCode(other.TrangThai, DoiCaConstants.Cancelled))
            {
                continue;
            }
            if (other.NgayLamViec.Date == candidate.NgayLamViec.Date)
            {
                // Current database has one non-cancelled assignment per employee/date.
                throw new BusinessException(DoiCaConstants.ShiftOverlap);
            }
            if (other.ThoiGianBatDau < candidate.ThoiGianKetThuc && other.ThoiGianKetThuc > candidate.ThoiGianBatDau)
            {
                throw new BusinessException(DoiCaConstants.ShiftOverlap);
            }
        }
    }

    private static DateTime SwapWeekStart(DateTime date)
    {
        var offset = ((int)date.DayOfWeek + 6) % 7;
        return date.Date.AddDays(-offset);
    }

    private static void ValidateSwapWorkWeeks(SwapScheduleRow a, SwapScheduleRow b, List<SwapScheduleRow> after)
    {
        var weekA = SwapWeekStart(a.NgayLamViec);
        var weekB = SwapWeekStart(b.NgayLamViec);
        ValidateSwapWorkWeek(a.MaNhanVien, weekA, after);
        ValidateSwapWorkWeek(b.MaNhanVien, weekA, after);
        if (weekA != weekB)
        {
            ValidateSwapWorkWeek(a.MaNhanVien, weekB, after);
            ValidateSwapWorkWeek(b.MaNhanVien, weekB, after);
        }
    }

    private static void ValidateSwapWorkWeek(string employee, DateTime start, List<SwapScheduleRow> after)
    {
        var dates = new HashSet<DateTime>();
        var end = start.AddDays(7);
        foreach (var row in after)
        {
            if (!SameSwapCode(row.MaNhanVien, employee) || !IsSwapWorking(row))
            {
                continue;
            }
            if (row.NgayLamViec.Date >= start && row.NgayLamViec.Date < end)
            {
                dates.Add(row.NgayLamViec.Date);
            }
        }
        if (dates.Count > DoiCaConstants.MinimumWorkDays)
        {
            throw new BusinessException(DoiCaConstants.MinWorkDays);
        }
    }

    private static void ValidateSwapStaffing(SwapScheduleRow group, List<SwapDemandRow> demands, List<SwapScheduleRow> after)
    {
        SwapDemandRow? dated = null;
        SwapDemandRow? weekly = null;
        var weekday = (int)group.NgayLamViec.DayOfWeek + 1;
        foreach (var demand in demands)
        {
            if (!SameSwapCode(demand.MaPhongBan, group.MaBoPhan) || !SameSwapCode(demand.MaCa, group.MaCa))
            {
                continue;
            }

            if (!demand.NgayApDung.HasValue)
            {
                dated = demand; 
                break;
            }

            if (demand.NgayApDung.HasValue)
            {
                if (demand.NgayApDung.Value.Date == group.NgayLamViec.Date)
                {
                    if (dated != null)
                    {
                        throw new BusinessException(DoiCaConstants.ConfigurationRequired);
                    }
                    dated = demand;
                }
            }
            else if (demand.ThuTrongTuan == weekday)
            {
                if (weekly != null)
                {
                    throw new BusinessException(DoiCaConstants.ConfigurationRequired);
                }
                weekly = demand;
            }
        }
        var selected = dated;
        if (selected == null)
        {
            selected = weekly;
        }
        if (selected == null || selected.SoLuongToiThieu < 0 || selected.SoLuongToiDa < selected.SoLuongToiThieu)
        {
            throw new BusinessException(DoiCaConstants.ConfigurationRequired);
        }
        var employees = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var row in after)
        {
            if (row.NgayLamViec.Date == group.NgayLamViec.Date && SameSwapCode(row.MaBoPhan, group.MaBoPhan)
                && SameSwapCode(row.MaCa, group.MaCa) && IsSwapWorking(row))
            {
                employees.Add(row.MaNhanVien.Trim());
            }
        }
        if (employees.Count < selected.SoLuongToiThieu || employees.Count > selected.SoLuongToiDa)
        {
            throw new BusinessException(DoiCaConstants.StaffingViolation);
        }
    }
}
