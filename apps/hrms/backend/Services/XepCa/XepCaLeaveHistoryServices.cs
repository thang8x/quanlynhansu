using System.Security.Claims;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    public async Task<ActionResults<List<LeaveHistoryDto>>> GetLeaveHistoryAsync(
        DateTime tuNgay, DateTime denNgay, string? maBoPhan, string? maNhanVien)
    {
        try
        {
            context.RequireCurrentUserName(NghiPhepConstants.AccessDenied, 50);
            tuNgay = LeaveLocal(tuNgay);
            denNgay = LeaveLocal(denNgay);
            Require(tuNgay >= new DateTime(1753, 1, 1) && denNgay > tuNgay
                && denNgay.Year < 9999 && (denNgay-tuNgay).TotalDays <= 366, NghiPhepConstants.InvalidDateRange);
            maBoPhan = Clean(maBoPhan);
            maNhanVien = Clean(maNhanVien);
            Require((maBoPhan == null || ValidCode(maBoPhan, 2))
                && (maNhanVien == null || ValidCode(maNhanVien, 6)), ErrorMessagesCode.XepCa.InvalidInput);
            var global = Principal.IsInRole(PermissionConstants.POLICY_ADMIN) || Principal.IsInRole(PermissionConstants.POLICY_HR_STAFF);
            if (!global)
            {
                Require(Principal.IsInRole(PermissionConstants.POLICY_HOD), NghiPhepConstants.AccessDenied);
                var department = Clean(Principal.FindFirstValue("MaBoPhan"));
                Require(department != null && ValidCode(department, 2)
                    && (maBoPhan == null || string.Equals(maBoPhan, department, StringComparison.OrdinalIgnoreCase)), NghiPhepConstants.AccessDenied);
                maBoPhan = department;
            }
            return new() { Data = await data.GetLeaveHistoryAsync(tuNgay, denNgay, maBoPhan, maNhanVien) };
        }
        catch (BusinessException ex) { return new() { IsResults = false, Message = ex.Message }; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Leave history query failed");
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }
}
