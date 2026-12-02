using System.Security.Claims;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    public async Task<ActionResults<DuyetDonNghiPhepDto>> DuyetDonNghiPhepAsync(DuyetDonNghiPhepInput input)
    {
        try
        {
            Require(input != null && input.Id > 0, ErrorMessagesCode.XepCa.InvalidInput);
            var user = context.RequireCurrentUserName(NghiPhepConstants.AccessDenied, 20);
            var global = Principal.IsInRole(PermissionConstants.POLICY_ADMIN)
                || Principal.IsInRole(PermissionConstants.POLICY_HR_STAFF);
            Require(global || Principal.IsInRole(PermissionConstants.POLICY_HOD), NghiPhepConstants.AccessDenied);
            var approver = Principal.Claims.FirstOrDefault(c =>
                c.Type.Equals("MaNhanVien", StringComparison.OrdinalIgnoreCase))?.Value.Trim();
            Require(ValidCode(approver, 6), NghiPhepConstants.AccessDenied);
            var department = Clean(Principal.FindFirstValue("MaBoPhan"));
            Require(global || ValidCode(department, 2), NghiPhepConstants.AccessDenied);

            await uow.BeginTransactionAsync();
            try
            {
                var leave = await data.GetLeaveForApprovalAsync(input!.Id, uow);
                Require(leave != null, NghiPhepConstants.LeaveNotFound);
                Require(global || Clean(leave!.MaBoPhan) == department, NghiPhepConstants.AccessDenied);
                Require(leave!.TinhTrang.Trim() == NghiPhepConstants.New, NghiPhepConstants.LeaveNotPending);
                Require(leave.EmployeeExists, NghiPhepConstants.EmployeeNotFound);
                Require(ValidCode(leave.MaNhanVien.Trim(), 6) && ValidCode(leave.LoaiNghiPhep.Trim(), 2),
                    ErrorMessagesCode.XepCa.InvalidInput);
                // A midnight DenNgay means the entire final work date, including its overnight shift.
                Require(leave.TuNgay >= new DateTime(1753, 1, 1) && leave.DenNgay.Year <= 9998
                    && (leave.DenNgay > leave.TuNgay || (leave.DenNgay == leave.TuNgay && leave.TuNgay.TimeOfDay == TimeSpan.Zero))
                    && (leave.DenNgay.Date - leave.TuNgay.Date).Days < 366, NghiPhepConstants.InvalidDateRange);
                var fromDate = leave.TuNgay.Date;
                var toDateExclusive = leave.DenNgay.Date.AddDays(1);
                var overlapEnd = leave.DenNgay.TimeOfDay == TimeSpan.Zero ? toDateExclusive : leave.DenNgay;
                Require(await data.LeaveTypeExistsAsync(leave.LoaiNghiPhep.Trim(), uow), NghiPhepConstants.LeaveTypeInvalid);
                Require(!await data.HasApprovedLeaveOverlapAsync(leave.Id, leave.MaNhanVien,
                    leave.TuNgay, overlapEnd, uow), NghiPhepConstants.LeaveOverlap);
                var schedules = await data.GetLeaveApprovalSchedulesAsync(leave.MaNhanVien, fromDate, toDateExclusive, uow);
                Require(global || schedules.All(s => Clean(s.MaBoPhan) == department), NghiPhepConstants.AccessDenied);
                var changes = BuildLeaveApprovalChanges(leave, schedules);
                Require(changes.Count > 0, NghiPhepConstants.NoScheduleFound);
                var now = TimeZoneInfo.ConvertTime((timeProvider ?? TimeProvider.System).GetUtcNow(), LeaveTimeZone).DateTime;
                var result = await data.SaveLeaveApprovalAsync(leave, JsonSerializer.Serialize(changes),
                    approver!, user, now, uow);
                Require(result != null && result.SoPhanCongCapNhat == changes.Count(c => c.Id.HasValue)
                    && result.SoPhanCongTaoMoi == changes.Count(c => c.Id == null), NghiPhepConstants.UpdateConflict);
                await uow.CommitAsync();
                return new() { Data = result };
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch (Exception ex) { logger.LogError(ex, "Leave approval rollback failed"); }
                throw;
            }
        }
        catch (BusinessException ex) { return new() { IsResults = false, Message = ex.Message }; }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.BusinessRule && ex.Message == NghiPhepConstants.UpdateConflict)
        { return new() { IsResults = false, Message = NghiPhepConstants.UpdateConflict }; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Leave approval failed for {LeaveId}", input?.Id);
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    private static List<LeaveApprovalChange> BuildLeaveApprovalChanges(
        LeaveApprovalRequest leave, List<LeaveApprovalSchedule> schedules)
    {
        Require(!schedules.GroupBy(s => s.NgayLamViec.Date).Any(g => g.Count() > 1), NghiPhepConstants.MultipleShiftsUnsupported);
        var byDate = schedules.ToDictionary(s => s.NgayLamViec.Date);
        var changes = new List<LeaveApprovalChange>();
        for (var day = leave.TuNgay.Date; day <= leave.DenNgay.Date; day = day.AddDays(1))
        {
            var change = new LeaveApprovalChange
            {
                NgayLamViec = day, ThoiGianBatDau = day, ThoiGianKetThuc = day, ToanCa = true
            };
            if (byDate.TryGetValue(day, out var row))
            {
                Require(string.IsNullOrWhiteSpace(row.MaLoaiNghiPhep), NghiPhepConstants.LeaveOverlap);
                change.Id = row.Id;
                change.OriginalStart = row.ThoiGianBatDau;
                change.OriginalEnd = row.ThoiGianKetThuc;
                var start = row.ThoiGianBatDau;
                var end = row.ThoiGianKetThuc;
                // Existing rest-day rows already represent 00:00; preserve that representation.
                if (start != day || end != day || row.MaCa.Trim() != "DO000")
                {
                    if (start == day && end == day && row.GioBatDau.HasValue && row.GioKetThuc.HasValue)
                    {
                        start = day.Add(row.GioBatDau.Value);
                        end = day.Add(row.GioKetThuc.Value);
                        if (end < start || (end == start && row.QuaNgay)) end = end.AddDays(1);
                    }
                    Require(start.Date == day && end > start && end - start <= TimeSpan.FromDays(1),
                        NghiPhepConstants.ScheduleDurationUnsupported);
                    // Only boundary dates can retain working time. Interior work dates are full leave.
                    var from = day == leave.TuNgay.Date ? leave.TuNgay : start;
                    var to = day == leave.DenNgay.Date && leave.DenNgay.TimeOfDay != TimeSpan.Zero ? leave.DenNgay : end;
                    if (from >= end || to <= start) continue;
                    if (from > start || to < end)
                    {
                        Require(from <= start || to >= end, NghiPhepConstants.LeaveSplitsShift);
                        change.ToanCa = false;
                        change.ThoiGianBatDau = from <= start ? to : start;
                        change.ThoiGianKetThuc = to >= end ? from : end;
                    }
                }
            }
            changes.Add(change);
        }
        return changes;
    }
}
