using HrmsApi.Dto.XepCa;

namespace HrmsApi.Services.XepCa;

public static partial class WeeklyRotationPlanner
{
    private static bool RestConflict(DateTime start, DateTime end, DateTime otherStart, DateTime otherEnd)
    {
        if (start >= otherEnd) return start - otherEnd < TimeSpan.FromMinutes(60);
        if (otherStart >= end) return otherStart - end < TimeSpan.FromMinutes(60);
        return true;
    }

    private static int ExistingWorkCount(string employee, LichXoayCaInput input,
        List<RotationExistingSchedule> existing)
    {
        var days = new HashSet<DateTime>();
        foreach (var row in existing)
        {
            if (row.MaNhanVienLamViec != employee) continue;
            if (row.NgayLamViec.Date < input.TuNgay.ToDateTime(TimeOnly.MinValue) || row.NgayLamViec.Date > input.DenNgay.ToDateTime(TimeOnly.MinValue)) continue;
            if (row.ThoiGianKetThuc <= row.ThoiGianBatDau) continue;
            if (row.MaCa == "DO000") continue;
            days.Add(row.NgayLamViec.Date);
        }
        return days.Count;
    }

    private static int WorkCount(RotationEmployee employee, LichXoayCaInput input,
        List<RotationExistingSchedule> existing, List<LichXoayCaRowDto> planned)
    {
        int count = ExistingWorkCount(employee.MaNhanVien, input, existing);
        foreach (var row in planned)
            if (row.MaNhanVienLamViec == employee.MaNhanVien && row.MaCa != "DO000") count++;
        return count;
    }

    // Augment assignments through donor swaps: grow an under-assigned employee's week
    // without losing another person's work day or exceeding any shift's maximum.
    private static void RepairWorkingDays(LichXoayCaInput input, List<RotationEmployee> employees,
        List<Slot> slots, List<RotationFixedShift> rules, List<RotationExistingSchedule> existing,
        List<LichXoayCaRowDto> planned)
    {
        long capacity = 0;
        foreach (var slot in slots) capacity += slot.Maximum;
        if (planned.Count >= capacity) return;
        int budget = 50_000;
        bool changed;
        do
        {
            changed = false;
            foreach (var employee in employees)
            {
                while (WorkCount(employee, input, existing, planned) < 6 && budget > 0)
                {
                    var visiting = new HashSet<string>(StringComparer.Ordinal);
                    if (!TryAddWorkDay(employee, input, employees, slots, rules, existing, planned, visiting, ref budget)) break;
                    changed = true;
                }
            }
        } while (changed && budget > 0);
    }

    private static bool TryAddWorkDay(RotationEmployee employee, LichXoayCaInput input,
        List<RotationEmployee> employees, List<Slot> slots, List<RotationFixedShift> rules,
        List<RotationExistingSchedule> existing, List<LichXoayCaRowDto> planned,
        HashSet<string> visiting, ref int budget)
    {
        if (budget-- <= 0) return false;
        if (!visiting.Add(employee.MaNhanVien)) return false;
        try
        {
            for (int day = 0; day < 7; day++)
            {
                var date = input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day);
                if (employee.NgayNghiViec != null && employee.NgayNghiViec.Value.Date <= date) continue;
                var fixedRule = FindFixedRule(rules, employee.MaNhanVien, date);
                foreach (var slot in slots)
                {
                    if (slot.Date != date || slot.Maximum == 0) continue;
                    if (fixedRule != null && fixedRule.MaCa != slot.Shift.MaCa) continue;
                    var start = slot.Start;
                    var end = slot.End;
                    if (Conflicts(employee.MaNhanVien, date, start, end, existing, planned)) continue;
                    var replacement = new LichXoayCaRowDto
                    {
                        NgayLamViec = date, MaNhanVien = employee.MaNhanVien, MaChucVu = employee.MaChucVu,
                        MaBoPhan = input.MaBoPhan, MaCa = slot.Shift.MaCa, ThoiGianBatDau = start, ThoiGianKetThuc = end
                    };
                    var donors = new List<LichXoayCaRowDto>();
                    foreach (var row in planned)
                        if (row.NgayLamViec == date && row.MaCa == slot.Shift.MaCa) donors.Add(row);
                    if (donors.Count < slot.Maximum)
                    {
                        planned.Add(replacement);
                        return true;
                    }
                    foreach (var donor in donors)
                    {
                        if (visiting.Contains(donor.MaNhanVienLamViec)) continue;
                        RotationEmployee? donorEmployee = null;
                        foreach (var person in employees)
                            if (person.MaNhanVien == donor.MaNhanVienLamViec) { donorEmployee = person; break; }
                        if (donorEmployee == null) continue;
                        int oldIndex = planned.IndexOf(donor);
                        planned.RemoveAt(oldIndex);
                        planned.Add(replacement);
                        if (TryAddWorkDay(donorEmployee, input, employees, slots, rules, existing, planned, visiting, ref budget))
                            return true;
                        planned.Remove(replacement);
                        planned.Insert(oldIndex, donor);
                    }
                }
            }
            return false;
        }
        finally { visiting.Remove(employee.MaNhanVien); }
    }

    private static void AddUnassignedDays(LichXoayCaResultDto result, LichXoayCaInput input,
        List<RotationEmployee> employees, List<RotationExistingSchedule> existing)
    {
        result.SoCaLamViec = result.PhanCong.Count;
        foreach (var employee in employees)
        {
            for (int day = 0; day < 7; day++)
            {
                var date = input.TuNgay.ToDateTime(TimeOnly.MinValue).AddDays(day);
                bool hasRecord = false;
                foreach (var row in result.PhanCong)
                    if (row.MaNhanVien == employee.MaNhanVien && row.NgayLamViec == date) { hasRecord = true; break; }
                foreach (var row in existing)
                    if (row.MaNhanVien == employee.MaNhanVien && row.NgayLamViec.Date == date) hasRecord = true;
                if (hasRecord) continue;
                result.PhanCong.Add(new LichXoayCaRowDto
                {
                    NgayLamViec = date, MaNhanVien = employee.MaNhanVien, MaBoPhan = input.MaBoPhan,
                    MaChucVu = employee.MaChucVu, MaCa = "DO000", ThoiGianBatDau = date, ThoiGianKetThuc = date,
                    GioCongChuan = 0m
                });
                result.SoNgayDO000++;
            }
        }
        result.SoPhanCong = result.PhanCong.Count;
    }
}
