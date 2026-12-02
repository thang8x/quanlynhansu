using HrmsApi.Constants;
using HrmsApi.Common;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Services.XepCa;

/// <summary>Deterministic weekly heuristic: balanced rest days, daily minimum-cost matching,
/// and seven alternative rest-day arrangements. Partial schedules explicitly report deficits.</summary>
public static partial class WeeklyRotationPlanner
{
    private sealed class Slot
    {
        public required CaLamViecDto Shift;
        public required DateTime Date;
        public required DateTime Start;
        public required DateTime End;
        public int Minimum;
        public int Maximum;
        public int ExistingCount;
        public List<RotationFixedShift> Owners = [];
    }

    private sealed class Choice
    {
        public required RotationEmployee Employee;
        public required Slot Slot;
        public required DateTime Start;
        public required DateTime End;
        public required MinimumCostMatching.Edge Edge;
    }

    public static LichXoayCaResultDto Create(LichXoayCaInput input,
        List<RotationEmployee> employees, List<CaLamViecDto> shifts,
        List<RotationDemand> demands, List<RotationFixedShift> fixedShifts,
        List<RotationExistingSchedule> existing)
    {
        foreach (var employee in employees) employee.MaNhanVien = employee.MaNhanVien.Trim();
        foreach (var shift in shifts)
        {
            shift.MaCa = shift.MaCa.Trim();
            shift.LoaiHinhLamViec = shift.LoaiHinhLamViec.Trim();
        }
        foreach (var demand in demands) demand.MaCa = demand.MaCa.Trim();
        foreach (var rule in fixedShifts)
        {
            rule.MaNhanVien = rule.MaNhanVien.Trim();
            rule.MaCa = rule.MaCa.Trim();
            rule.NhanVienThayTheUuTienId = rule.NhanVienThayTheUuTienId?.Trim();
        }
        foreach (var row in existing)
        {
            row.MaNhanVien = row.MaNhanVien.Trim();
            row.MaNhanVienThaThe = row.MaNhanVienThaThe?.Trim();
        }
        // Any non-cancelled assignment in this week reserves the employee's whole week.
        var weekStart = input.TuNgay.ToDateTime(TimeOnly.MinValue);
        var weekEnd = input.DenNgay.ToDateTime(TimeOnly.MinValue);
        var scheduledEmployees = new HashSet<string>(StringComparer.Ordinal);
        foreach (var row in existing)
        {
            if (row.NgayLamViec.Date < weekStart || row.NgayLamViec.Date > weekEnd) continue;
            scheduledEmployees.Add(row.MaNhanVien);
            scheduledEmployees.Add(row.MaNhanVienLamViec);
        }
        employees = employees.FindAll(employee => !scheduledEmployees.Contains(employee.MaNhanVien));
        fixedShifts = fixedShifts.FindAll(rule => !scheduledEmployees.Contains(rule.MaNhanVien));
        employees.Sort(CompareEmployees);
        var usedShiftCodes = new HashSet<string>(StringComparer.Ordinal);
        foreach (var demand in demands) usedShiftCodes.Add(demand.MaCa);
        foreach (var rule in fixedShifts) usedShiftCodes.Add(rule.MaCa);
        var shiftMap = new Dictionary<string, CaLamViecDto>(StringComparer.Ordinal);
        foreach (var shift in shifts)
        {
            if (!shift.IsActive) continue;
            if (shift.LoaiHinhLamViec != "C") continue;
            if (!usedShiftCodes.Contains(shift.MaCa)) continue;
            shiftMap.Add(shift.MaCa, shift);
        }
        var employeeMap = new Dictionary<string, RotationEmployee>(StringComparer.Ordinal);
        foreach (var employee in employees) employeeMap.Add(employee.MaNhanVien, employee);
        foreach (var rule in fixedShifts)
        {
            if (!employeeMap.ContainsKey(rule.MaNhanVien) || !shiftMap.ContainsKey(rule.MaCa)
                || (rule.NgayKetThuc != null && rule.NgayKetThuc.Value.Date < rule.NgayBatDau.Date))
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidFixedShift);
        }
        var slots = BuildSlots(input, shiftMap, demands, fixedShifts);
        var existingCounts = existing.Where(row => row.ThoiGianKetThuc > row.ThoiGianBatDau)
            .GroupBy(row => (row.NgayLamViec.Date, Department: row.MaBoPhan?.Trim(), Shift: row.MaCa.Trim()))
            .ToDictionary(group => group.Key, group => group.Select(row => row.MaNhanVienLamViec).Distinct(StringComparer.Ordinal).Count());
        foreach (var slot in slots)
        {
            slot.ExistingCount = existingCounts.GetValueOrDefault((slot.Date, input.MaBoPhan, slot.Shift.MaCa));
            slot.Minimum = Math.Max(0, slot.Minimum - slot.ExistingCount);
            slot.Maximum = Math.Max(0, slot.Maximum - slot.ExistingCount);
        }

        LichXoayCaResultDto? best = null;
        long bestScore = long.MaxValue;
        for (int attempt = 0; attempt < 7; attempt++)
        {
            var candidate = BuildAttempt(input, employees, slots, fixedShifts, existing, attempt);
            long score = Score(candidate);
            if (score < bestScore)
            {
                best = candidate;
                bestScore = score;
            }
            if (candidate.DuDinhBien && candidate.TatCaNhanVienDuSauNgay) break;
        }
        if (slots.Count == 0)
        {
            best!.DuDinhBien = false;
            best.CanhBao.Add("Chua cau hinh dinh bien; cac ngay chua phan ca duoc luu DO000.");
        }
        AddUnassignedDays(best!, input, employees, existing);
        return best!;
    }

    private static int CompareEmployees(RotationEmployee left, RotationEmployee right)
    {
        return string.CompareOrdinal(left.MaNhanVien, right.MaNhanVien);
    }

    private static List<Slot> BuildSlots(LichXoayCaInput input,
        Dictionary<string, CaLamViecDto> shifts, List<RotationDemand> demands,
        List<RotationFixedShift> fixedShifts)
    {
        var result = new List<Slot>();
        var shiftCodes = new List<string>(shifts.Keys);
        shiftCodes.Sort(StringComparer.Ordinal);
        var demandsByShift = demands.ToLookup(demand => demand.MaCa, StringComparer.Ordinal);
        var rulesByShift = fixedShifts.ToLookup(rule => rule.MaCa, StringComparer.Ordinal);
        for (int day = 0; day < 7; day++)
        {
            var date = input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day);
            int weekday = (int)date.DayOfWeek; // NhuCauDinhBien: Sunday=1, Monday=2.
            foreach (var code in shiftCodes)
            {
                RotationDemand? dated = null;
                RotationDemand? template = null;
                foreach (var demand in demandsByShift[code])
                {
                    if (demand.SoLuongToiThieu < 0 || demand.SoLuongToiDa < demand.SoLuongToiThieu)
                        throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidDemand);
                    if (demand.NgayApDung?.Date == date)
                    {
                        if (dated != null) throw new BusinessException(ErrorMessagesCode.XepCa.RotationDuplicateDemand);
                        dated = demand;
                    }
                    else if (demand.NgayApDung == null && demand.ThuTrongTuan == weekday)
                    {
                        if (template != null) throw new BusinessException(ErrorMessagesCode.XepCa.RotationDuplicateDemand);
                        template = demand;
                    }
                }
                var selected = dated ?? template;
                var owners = new List<RotationFixedShift>();
                foreach (var rule in rulesByShift[code])
                {
                    if (rule.NgayBatDau.Date <= date
                        && (rule.NgayKetThuc == null || rule.NgayKetThuc.Value.Date >= date))
                        owners.Add(rule);
                }
                if (selected == null)
                {
                    if (owners.Count > 0) throw new BusinessException(ErrorMessagesCode.XepCa.RotationFixedShiftWithoutDemand);
                    continue;
                }
                GetShiftTimes(date, shifts[code], out DateTime start, out DateTime end);
                result.Add(new Slot
                {
                    Date = date.Date, Start = start, End = end, Shift = shifts[code], Minimum = Math.Max(selected.SoLuongToiThieu, owners.Count),
                    Maximum = selected.SoLuongToiDa, Owners = owners
                });
            }
            var fixedEmployees = new HashSet<string>(StringComparer.Ordinal);
            foreach (var slot in result)
            {
                if (slot.Date != date) continue;
                foreach (var owner in slot.Owners)
                    if (!fixedEmployees.Add(owner.MaNhanVien))
                        throw new BusinessException(ErrorMessagesCode.XepCa.RotationOverlappingFixedShifts);
            }
        }
        return result;
    }

    private static LichXoayCaResultDto BuildAttempt(LichXoayCaInput input,
        List<RotationEmployee> employees, List<Slot> slots, List<RotationFixedShift> rules,
        List<RotationExistingSchedule> existing, int attempt)
    {
        var result = new LichXoayCaResultDto { MaBoPhan = input.MaBoPhan, TuNgay = input.TuNgay, DenNgay = input.DenNgay };
        var assignedCounts = new Dictionary<string, int>(StringComparer.Ordinal);
        var shiftCounts = new Dictionary<(string Employee, string Shift), int>();
        var restDays = ChooseRestDays(input, employees, slots, rules, attempt);
        foreach (var employee in employees) assignedCounts.Add(employee.MaNhanVien, ExistingWorkCount(employee.MaNhanVien, input, existing));
        for (int day = 0; day < 7; day++)
        {
            var date = input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day);
            var dailySlots = new List<Slot>();
            foreach (var slot in slots) if (slot.Date == date) dailySlots.Add(slot);
            var flow = new MinimumCostMatching(2 + employees.Count + dailySlots.Count);
            int sink = 1 + employees.Count + dailySlots.Count;
            var choices = new List<Choice>();
            for (int index = 0; index < employees.Count; index++)
            {
                var employee = employees[index];
                int count = assignedCounts[employee.MaNhanVien];
                if (restDays[employee.MaNhanVien] == day || count >= 6
                    || (employee.NgayNghiViec != null && employee.NgayNghiViec.Value.Date <= date)) continue;
                RotationFixedShift? fixedRule = FindFixedRule(rules, employee.MaNhanVien, date);
                long fairnessCost = count * 1000L + Math.Clamp(employee.SoCaTruocDo, 0, 28) * 10L;
                if (fixedRule != null) fairnessCost -= 5_000_000;
                flow.Add(0, 1 + index, 1, fairnessCost);
                for (int slotIndex = 0; slotIndex < dailySlots.Count; slotIndex++)
                {
                    var slot = dailySlots[slotIndex];
                    if (fixedRule != null && fixedRule.MaCa != slot.Shift.MaCa) continue;
                    var start = slot.Start;
                    var end = slot.End;
                    if (Conflicts(employee.MaNhanVien, date, start, end, existing, result.PhanCong)) continue;
                    long preferenceCost = ReplacementCost(slot, employee.MaNhanVien, fixedRule, restDays, day);
                    shiftCounts.TryGetValue((employee.MaNhanVien, slot.Shift.MaCa), out int sameShiftCount);
                    if (fixedRule == null) preferenceCost += sameShiftCount * 100L;
                    var edge = flow.Add(1 + index, 1 + employees.Count + slotIndex, 1, preferenceCost);
                    choices.Add(new Choice { Employee = employee, Slot = slot, Start = start, End = end, Edge = edge });
                }
            }
            for (int index = 0; index < dailySlots.Count; index++)
            {
                var slot = dailySlots[index];
                int minimum = Math.Min(slot.Minimum, slot.Maximum);
                flow.Add(1 + employees.Count + index, sink, minimum, -100_000_000);
                flow.Add(1 + employees.Count + index, sink, slot.Maximum - minimum, 0);
            }
            flow.Run(0, sink);
            var daily = new List<LichXoayCaRowDto>();
            foreach (var choice in choices)
            {
                if (choice.Edge.Capacity != 0) continue;
                var row = new LichXoayCaRowDto
                {
                    NgayLamViec = date, MaNhanVien = choice.Employee.MaNhanVien,
                    MaCa = choice.Slot.Shift.MaCa, MaBoPhan = input.MaBoPhan,
                    MaChucVu = choice.Employee.MaChucVu, ThoiGianBatDau = choice.Start, ThoiGianKetThuc = choice.End
                };
                daily.Add(row);
            }
            foreach (var row in daily)
            {
                assignedCounts[row.MaNhanVienLamViec]++;
                var shiftKey = (row.MaNhanVienLamViec, row.MaCa);
                shiftCounts.TryGetValue(shiftKey, out int previousShiftCount);
                shiftCounts[shiftKey] = previousShiftCount + 1;
                result.PhanCong.Add(row);
            }
        }
        RepairWorkingDays(input, employees, slots, rules, existing, result.PhanCong);
        foreach (var employee in employees)
            assignedCounts[employee.MaNhanVien] = ExistingWorkCount(employee.MaNhanVien, input, existing);
        for (int day = 0; day < 7; day++)
        {
            var date = input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day);
            var daily = new List<LichXoayCaRowDto>();
            var dailySlots = new List<Slot>();
            foreach (var row in result.PhanCong) if (row.NgayLamViec == date) daily.Add(row);
            foreach (var slot in slots) if (slot.Date == date) dailySlots.Add(slot);
            MarkReplacements(daily, dailySlots, assignedCounts);
            foreach (var row in daily) assignedCounts[row.MaNhanVienLamViec]++;
            foreach (var slot in dailySlots)
            {
                int count = 0;
                foreach (var row in daily) if (row.MaCa == slot.Shift.MaCa) count++;
                if (count < slot.Minimum)
                    result.ThieuDinhBien.Add(new LichXoayCaThieuDto
                    {
                        NgayLamViec = date, MaCa = slot.Shift.MaCa, SoLuongToiThieu = slot.Minimum + slot.ExistingCount,
                        SoLuongToiDa = slot.Maximum + slot.ExistingCount, SoLuongDaXep = count + slot.ExistingCount, SoLuongThieu = slot.Minimum - count
                    });
            }
        }
        foreach (var employee in employees)
        {
            var summary = new LichXoayCaNhanVienDto
            {
                MaNhanVien = employee.MaNhanVien, SoNgayDaXep = assignedCounts[employee.MaNhanVien],
                SoNgayConThieu = Math.Max(0, 6 - assignedCounts[employee.MaNhanVien])
            };
            for (int day = 0; day < 7; day++)
            {
                var date = input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day);
                bool works = false;
                foreach (var row in result.PhanCong)
                    if (row.NgayLamViec == date && row.MaNhanVienLamViec == employee.MaNhanVien) { works = true; break; }
                foreach (var row in existing)
                    if (row.MaNhanVienLamViec == employee.MaNhanVien && row.NgayLamViec.Date == date
                        && row.ThoiGianKetThuc > row.ThoiGianBatDau) works = true;
                if (!works) summary.NgayNghi.Add(date);
            }
            result.NhanVien.Add(summary);
        }
        result.SoPhanCong = result.PhanCong.Count;
        result.DuDinhBien = result.ThieuDinhBien.Count == 0;
        result.TatCaNhanVienDuSauNgay = true;
        foreach (var employee in result.NhanVien)
            if (employee.SoNgayDaXep != 6) result.TatCaNhanVienDuSauNgay = false;
        if (!result.DuDinhBien) result.CanhBao.Add("Chua xep du dinh bien; phan lich hop le van duoc luu.");
        if (!result.TatCaNhanVienDuSauNgay) result.CanhBao.Add("Co nhan vien chua du 6 ngay lam viec; xem danh sach NhanVien.");
        return result;
    }

    private static Dictionary<string, int> ChooseRestDays(LichXoayCaInput input,
        List<RotationEmployee> employees, List<Slot> slots, List<RotationFixedShift> rules, int attempt)
    {
        var rest = new Dictionary<string, int>(StringComparer.Ordinal);
        var offCounts = new int[7];
        var required = new int[7];
        var maximum = new int[7];
        foreach (var slot in slots)
        {
            int day = (int)(slot.Date - input.TuNgay.ToDateTime(TimeOnly.MinValue)).TotalDays;
            required[day] += slot.Minimum;
            maximum[day] += slot.Maximum;
        }
        int ordinal = 0;
        foreach (var employee in employees)
        {
            int bestDay = 0;
            long best = long.MaxValue;
            for (int offset = 0; offset < 7; offset++)
            {
                int day = (attempt + ordinal + offset) % 7;
                int shortage = Math.Max(0, required[day] - (employees.Count - offCounts[day] - 1));
                bool unavailable = maximum[day] == 0
                    || (employee.NgayNghiViec != null && employee.NgayNghiViec.Value.Date <= input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day));
                long score = shortage * 1_000_000L + offCounts[day] * 100L + offset;
                if (unavailable) score -= 10_000_000;
                foreach (var rule in rules)
                {
                    if (rule.MaNhanVien == employee.MaNhanVien && rule.NhanVienThayTheUuTienId != null
                        && rest.TryGetValue(rule.NhanVienThayTheUuTienId, out int preferredRest) && preferredRest == day)
                        score += 10_000;
                    if (rule.NhanVienThayTheUuTienId == employee.MaNhanVien
                        && rest.TryGetValue(rule.MaNhanVien, out int ownerRest) && ownerRest == day)
                        score += 10_000;
                }
                if (score < best) { best = score; bestDay = day; }
            }
            rest.Add(employee.MaNhanVien, bestDay);
            offCounts[bestDay]++;
            ordinal++;
        }
        return rest;
    }

    private static RotationFixedShift? FindFixedRule(List<RotationFixedShift> rules, string employee, DateTime date)
    {
        foreach (var rule in rules)
            if (rule.MaNhanVien == employee && rule.NgayBatDau.Date <= date
                && (rule.NgayKetThuc == null || rule.NgayKetThuc.Value.Date >= date)) return rule;
        return null;
    }

    private static bool Conflicts(string employee, DateTime date, DateTime start, DateTime end,
        List<RotationExistingSchedule> existing, List<LichXoayCaRowDto> planned)
    {
        foreach (var row in existing)
        {
            if (row.MaNhanVienLamViec != employee) continue;
            if (row.NgayLamViec.Date == date) return true;
            if (row.ThoiGianKetThuc <= row.ThoiGianBatDau) continue;
            if (RestConflict(start, end, row.ThoiGianBatDau, row.ThoiGianKetThuc)) return true;
        }
        foreach (var row in planned)
        {
            if (row.MaNhanVienLamViec != employee) continue;
            if (row.NgayLamViec == date) return true;
            if (row.MaCa == "DO000") continue;
            if (RestConflict(start, end, row.ThoiGianBatDau, row.ThoiGianKetThuc)) return true;
        }
        return false;
    }

    private static long ReplacementCost(Slot slot, string employee, RotationFixedShift? ownRule,
        Dictionary<string, int> rests, int day)
    {
        if (ownRule != null) return 0;
        bool replaces = false;
        foreach (var owner in slot.Owners)
        {
            if (rests[owner.MaNhanVien] != day) continue;
            replaces = true;
            if (owner.NhanVienThayTheUuTienId == employee) return 0;
        }
        return replaces ? 1_000_000 : 0;
    }

    private static void MarkReplacements(List<LichXoayCaRowDto> daily, List<Slot> slots,
        Dictionary<string, int> counts)
    {
        foreach (var slot in slots)
        {
            var substitutes = new List<LichXoayCaRowDto>();
            var absent = new List<RotationFixedShift>();
            foreach (var row in daily)
            {
                if (row.MaCa != slot.Shift.MaCa) continue;
                bool ownSlot = false;
                foreach (var owner in slot.Owners) if (owner.MaNhanVien == row.MaNhanVien) ownSlot = true;
                if (!ownSlot) substitutes.Add(row);
            }
            foreach (var owner in slot.Owners)
            {
                bool present = false;
                foreach (var row in daily) if (row.MaNhanVien == owner.MaNhanVien && row.MaCa == slot.Shift.MaCa) present = true;
                if (!present) absent.Add(owner);
            }
            // Reserve designated substitutes before assigning fallbacks for the remaining owners.
            foreach (var owner in absent)
            {
                for (int index = 0; index < substitutes.Count; index++)
                {
                    var row = substitutes[index];
                    if (row.MaNhanVien != owner.NhanVienThayTheUuTienId) continue;
                    row.MaNhanVienThaThe = owner.MaNhanVien;
                    substitutes.RemoveAt(index);
                    break;
                }
            }
            foreach (var owner in absent)
            {
                bool covered = false;
                foreach (var row in daily) if ((row.MaNhanVien == owner.MaNhanVien || row.MaNhanVienThaThe == owner.MaNhanVien) && row.MaCa == slot.Shift.MaCa) covered = true;
                if (covered || substitutes.Count == 0) continue;
                int best = 0;
                for (int index = 1; index < substitutes.Count; index++)
                {
                    int current = counts[substitutes[index].MaNhanVien];
                    int selected = counts[substitutes[best].MaNhanVien];
                    if (current < selected || (current == selected
                        && string.CompareOrdinal(substitutes[index].MaNhanVien, substitutes[best].MaNhanVien) < 0)) best = index;
                }
                var replacement = substitutes[best];
                replacement.MaNhanVienThaThe = owner.MaNhanVien;
                substitutes.RemoveAt(best);
            }
        }
    }

    private static long Score(LichXoayCaResultDto result)
    {
        long shortage = 0, employeeShortage = 0;
        foreach (var slot in result.ThieuDinhBien) shortage += slot.SoLuongThieu;
        foreach (var employee in result.NhanVien) employeeShortage += employee.SoNgayConThieu;
        long coverageWeight = result.NhanVien.Count * 6L + 1;
        return shortage * coverageWeight + employeeShortage;
    }
}

