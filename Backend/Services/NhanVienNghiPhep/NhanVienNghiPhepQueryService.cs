using System.Security.Claims;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienNghiPhep;
using HrmsApi.Repositories.NhanVienNghiPhep;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.NhanVienNghiPhep;

public sealed class NhanVienNghiPhepQueryService(
    INhanVienNghiPhepQueryData data, IHttpContextAccessor context,
    ILogger<NhanVienNghiPhepQueryService> logger, TimeProvider? timeProvider = null) : INhanVienNghiPhepQueryService
{
    public Task<ActionResults<LichSuNhanVienNghiPhepPage>> GetHistoryAsync(LichSuNhanVienNghiPhepInput? input = null) =>
        ReadHistoryAsync(input, null, false);

    public Task<ActionResults<LichSuNhanVienNghiPhepPage>> GetEmployeeHistoryAsync(
        string maNhanVien, LichSuNhanVienNghiPhepInput? input = null) => ReadHistoryAsync(input, maNhanVien, true);

    private async Task<ActionResults<LichSuNhanVienNghiPhepPage>> ReadHistoryAsync(
        LichSuNhanVienNghiPhepInput? input, string? employee, bool requireEmployee)
    {
        try
        {
            input ??= new();
            var department = Department(input.MaBoPhan);
            var inputEmployee = Code(input.MaNhanVien, 6);
            employee = Code(employee, 6);
            Require(!requireEmployee || employee != null, ErrorMessagesCode.Common.InvalidInput);
            Require(employee == null || inputEmployee == null || employee == inputEmployee, ErrorMessagesCode.Common.InvalidInput);
            employee ??= inputEmployee;
            var status = Code(input.TinhTrang, 1);
            Require(status == null || status is NghiPhepConstants.New or NghiPhepConstants.Approved or NghiPhepConstants.Cancelled,
                ErrorMessagesCode.Common.InvalidInput);
            Require(input.PageIndex >= PagingConstants.FirstPage && input.PageSize is >= 1 and <= PagingConstants.MaxPageSize, ErrorMessagesCode.Common.InvalidInput);
            return Success(await data.GetHistoryAsync(input.Thang, input.Nam, department, employee, status,
                input.PageIndex, input.PageSize));
        }
        catch (BusinessException ex) { return Failure<LichSuNhanVienNghiPhepPage>(ex.Message); }
        catch (Exception ex)
        {
            logger.LogError(ex, "Employee leave history query failed.");
            return Failure<LichSuNhanVienNghiPhepPage>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<ThongKeNghiPhepCuaNhanVienDto>> GetStatisticsAsync(
        string maNhanVien, ThongKeNghiPhepInput? input = null)
    {
        try
        {
            var department = Department(null);
            var employee = Code(maNhanVien, 6);
            Require(employee != null, ErrorMessagesCode.Common.InvalidInput);
            input ??= new();
            var range = NghiPhepTimeRangeResolver.Resolve(input, Today());
            var result = await data.GetStatisticsAsync(range.TuNgay, range.DenNgayExclusive, employee!, department);
            result.MaNhanVien = employee!;
            result.Mode = NghiPhepTimeRangeResolver.ResolveMode(input);
            result.TuNgay = range.TuNgay;
            result.DenNgay = range.DenNgay;
            return Success(result);
        }
        catch (BusinessException ex) { return Failure<ThongKeNghiPhepCuaNhanVienDto>(ex.Message); }
        catch (Exception ex)
        {
            logger.LogError(ex, "Employee leave statistics query failed.");
            return Failure<ThongKeNghiPhepCuaNhanVienDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    private DateTime Today() => TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
        (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).Date;

    private string? Department(string? requested)
    {
        context.RequireCurrentUserName(NghiPhepConstants.AccessDenied, 50);
        var principal = context.HttpContext!.User;
        requested = Code(requested, 2);
        if (principal.IsInRole(PermissionConstants.POLICY_ADMIN) || principal.IsInRole(PermissionConstants.POLICY_HR_STAFF))
            return requested;
        Require(principal.IsInRole(PermissionConstants.POLICY_HOD), NghiPhepConstants.AccessDenied);
        var own = principal.FindFirstValue("MaBoPhan");
        own = string.IsNullOrWhiteSpace(own) ? null : own.Trim().ToUpperInvariant();
        Require(ValidCode(own, 2) && (requested == null || requested == own), NghiPhepConstants.AccessDenied);
        return own;
    }

    private static string? Code(string? value, int maxLength)
    {
        value = string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToUpperInvariant();
        Require(value == null || ValidCode(value, maxLength), ErrorMessagesCode.Common.InvalidInput);
        return value;
    }
}
