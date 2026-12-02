using System.Security.Claims;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    private static readonly TimeZoneInfo LeaveTimeZone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Ho_Chi_Minh");
    private static DateTime LeaveLocal(DateTime value) => value.Kind == DateTimeKind.Unspecified
        ? value : TimeZoneInfo.ConvertTimeFromUtc(value.ToUniversalTime(), LeaveTimeZone);

    public async Task<ActionResults<NhanVienNghiPhepDto>> CreateNhanVienNghiPhepAsync(NhanVienNghiPhepInput input)
    {
        try
        {
            Require(input != null, ErrorMessagesCode.XepCa.InvalidInput);
            input!.MaNhanVien = Clean(input.MaNhanVien) ?? "";
            input.LoaiNghiPhep = Clean(input.LoaiNghiPhep) ?? "";
            input.LyDoNghi = Clean(input.LyDoNghi) ?? "";
            Require(ValidCode(input.MaNhanVien, 6) && input.MaNhanVien.Length > 0
                && ValidCode(input.LoaiNghiPhep, 5) && input.LoaiNghiPhep.Length > 0
                && input.LyDoNghi.Length > 0, ErrorMessagesCode.XepCa.InvalidInput);
            input.TuNgay = LeaveLocal(input.TuNgay);
            input.DenNgay = LeaveLocal(input.DenNgay);
            Require(input.TuNgay >= new DateTime(1753,1,1) && input.DenNgay > input.TuNgay
                && input.DenNgay.Year < 9999 && (input.DenNgay-input.TuNgay).TotalDays <= 366
                && input.TuNgay.Ticks % TimeSpan.TicksPerSecond == 0
                && input.DenNgay.Ticks % TimeSpan.TicksPerSecond == 0, NghiPhepConstants.InvalidDateRange);
            var user = context.RequireCurrentUserName(NghiPhepConstants.AccessDenied, 20);
            var global = Principal.IsInRole(PermissionConstants.POLICY_ADMIN) || Principal.IsInRole(PermissionConstants.POLICY_HR_STAFF);
            Require(global || Principal.IsInRole(PermissionConstants.POLICY_HOD), NghiPhepConstants.AccessDenied);
            var department = Principal.FindFirstValue("MaBoPhan")?.Trim();
            await uow.BeginTransactionAsync();
            try
            {
                var employees = await data.GetLeaveEmployeeAsync(input.MaNhanVien, uow);
                Require(employees.Count > 0, NghiPhepConstants.EmployeeNotFound);
                Require(employees.Count == 1, NghiPhepConstants.EmployeeJobAmbiguous);
                Require(global || (!string.IsNullOrEmpty(department) && department == employees[0].MaBoPhan?.Trim()), NghiPhepConstants.AccessDenied);
                Require(await data.LeaveTypeExistsAsync(input.LoaiNghiPhep, uow), NghiPhepConstants.LeaveTypeInvalid);
                Require(!await data.LeaveOverlapsAsync(input, uow), NghiPhepConstants.LeaveOverlap);
                // Include the previous partition for overnight shifts. Phase 1 supports shifts <=24h.
                var schedules = await data.GetLeaveSchedulesAsync(input.MaNhanVien, input.TuNgay.Date.AddDays(-1), input.DenNgay.Date.AddDays(1), uow);
                // Reject previously changed shifts even when their remaining interval no longer overlaps.
                foreach (var row in schedules)
                    if (row.NgayLamViec.Date < input.DenNgay && row.NgayLamViec.Date.AddDays(2) > input.TuNgay)
                        Require(row.MaLoaiNghiPhep == null, NghiPhepConstants.LeaveOverlap);
                var affected = schedules.Where(r => r.ThoiGianBatDau < input.DenNgay && r.ThoiGianKetThuc > input.TuNgay).ToList();
                Require(affected.Count > 0, NghiPhepConstants.NoScheduleFound);
                Require(!affected.GroupBy(r => r.NgayLamViec.Date).Any(g => g.Count() > 1), NghiPhepConstants.MultipleShiftsUnsupported);
                decimal days = 0;
                foreach (var row in affected)
                {
                    Require(global || row.MaBoPhan?.Trim() == department, NghiPhepConstants.AccessDenied);
                    days += ClassifyLeave(row, input.TuNgay, input.DenNgay);
                }
                Require(days <= 999.99m, ErrorMessagesCode.XepCa.InvalidInput);
                var now = TimeZoneInfo.ConvertTime((timeProvider ?? TimeProvider.System).GetUtcNow(), LeaveTimeZone).DateTime;
                var result = new NhanVienNghiPhepDto { MaNhanVien=input.MaNhanVien, TuNgay=input.TuNgay, DenNgay=input.DenNgay,
                    NgayDangKyLichNghi=now.Date, LyDoNghi=input.LyDoNghi, LoaiNghiPhep=input.LoaiNghiPhep,
                    TinhTrang="A", SoNgayNghi=days, SoPhanCongCapNhat=affected.Count };
                result.Id = await data.InsertLeaveAsync(result, user, now, uow);
                Require(result.Id > 0, NghiPhepConstants.UpdateConflict);
                foreach (var row in affected)
                    Require(await data.UpdateLeaveScheduleAsync(row, input.LoaiNghiPhep, user, now, uow) == 1,
                        NghiPhepConstants.UpdateConflict);
                await uow.CommitAsync();
                return new() { Data=result };
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch (Exception rollbackError) { logger.LogError(rollbackError, "Leave rollback failed"); }
                throw;
            }
        }
        catch (BusinessException ex) { return new() { IsResults=false, Message=ex.Message }; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Create employee leave failed");
            return new() { IsResults=false, Message=ErrorMessagesCode.XepCa.InternalError };
        }
    }

    internal static decimal ClassifyLeave(PhanCongCaDto row, DateTime from, DateTime to)
    {
        var start = row.ThoiGianBatDau;
        var end = row.ThoiGianKetThuc;
        Require(end > start && end-start <= TimeSpan.FromDays(1)
            && start.Date == row.NgayLamViec.Date, NghiPhepConstants.ScheduleDurationUnsupported);
        var overlapStart = start > from ? start : from;
        var overlapEnd = end < to ? end : to;
        Require(overlapEnd > overlapStart, NghiPhepConstants.NoScheduleFound);
        if ((from <= start && to >= end) || overlapEnd-overlapStart >= TimeSpan.FromHours(6))
        {
            row.ToanCa = true;
            row.ThoiGianBatDau = row.ThoiGianKetThuc = row.NgayLamViec.Date;
            return 1m;
        }
        Require(overlapEnd-overlapStart >= TimeSpan.FromHours(4), NghiPhepConstants.LeaveDurationUnsupported);
        Require(overlapStart == start || overlapEnd == end, NghiPhepConstants.LeaveSplitsShift);
        row.ToanCa = false;
        if (overlapStart == start) row.ThoiGianBatDau = overlapEnd;
        else row.ThoiGianKetThuc = overlapStart;
        return .5m;
    }
}
