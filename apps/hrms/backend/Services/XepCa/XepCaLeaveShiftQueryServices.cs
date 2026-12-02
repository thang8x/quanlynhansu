using System.Security.Claims;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    public async Task<ActionResults<CaLamViecDonNghiPhepDto>> GetCaLamViecDonNghiPhepAsync(string maNhanVien, DateTime ngay)
    {
        try
        {
            context.RequireCurrentUserName(NghiPhepConstants.AccessDenied, 50);
            maNhanVien = Clean(maNhanVien)?.ToUpperInvariant() ?? "";
            Require(ValidCode(maNhanVien, 6), ErrorMessagesCode.XepCa.InvalidInput);
            ngay = ngay.Date;
            Require(ngay >= new DateTime(1753, 1, 1) && ngay.Year <= 9998, NghiPhepConstants.InvalidDateRange);
            var global = Principal.IsInRole(PermissionConstants.POLICY_ADMIN)
                || Principal.IsInRole(PermissionConstants.POLICY_HR_STAFF);
            var ownEmployee = Principal.Claims.FirstOrDefault(c =>
                c.Type.Equals("MaNhanVien", StringComparison.OrdinalIgnoreCase))?.Value.Trim();
            string? department = null;
            if (!global && !string.Equals(maNhanVien, ownEmployee, StringComparison.OrdinalIgnoreCase))
            {
                Require(Principal.IsInRole(PermissionConstants.POLICY_HOD), NghiPhepConstants.AccessDenied);
                department = Clean(Principal.FindFirstValue("MaBoPhan"));
                Require(ValidCode(department, 2), NghiPhepConstants.AccessDenied);
            }
            var rows = await data.GetCaLamViecDonNghiPhepAsync(maNhanVien, ngay, department);
            Require(rows.Count <= 1, NghiPhepConstants.MultipleShiftsUnsupported);
            return new() { Data = rows.SingleOrDefault() };
        }
        catch (BusinessException ex) { return new() { IsResults = false, Message = ex.Message }; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Leave form shift query failed");
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }
}
