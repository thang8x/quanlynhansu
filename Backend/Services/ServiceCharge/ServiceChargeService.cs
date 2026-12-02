using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.ServiceCharge;
using HrmsApi.Repositories;
using HrmsApi.Repositories.KyLuong;
using HrmsApi.Repositories.ServiceCharge;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.ServiceCharge;

public sealed class ServiceChargeService(ServiceChargeData data, KyLuongData payroll, IUnitOfWorks uow,
    IHttpContextAccessor context, ILogger<ServiceChargeService> logger, TimeProvider? timeProvider = null)
{
    private static readonly string[] Statuses = ["TEMPORATE", "FIXING", "COMPLETE"];

    private DateTime Now() => TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
        (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).DateTime;

    private Task<ActionResults<ServiceChargeDto>> Execute(Func<string, Task<ServiceChargeDto?>> action) =>
        ExecuteResult(async actor => new ActionResults<ServiceChargeDto> { Data = await action(actor) });

    private async Task<ActionResults<T>> ExecuteResult<T>(Func<string, Task<ActionResults<T>>> action)
    {
        try
        {
            var actor = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, 20);
            Require(new[]
            {
                PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
                PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF
            }.Any(role => context.HttpContext!.User.IsInRole(role)), "Bạn không có quyền quản lý Service Charge.");
            return await action(actor);
        }
        catch (BusinessException ex) { return Failure<T>(ex.Message); }
        catch (OperationCanceledException) { return Failure<T>(ErrorMessagesCode.System.RequestTimeout); }
        catch (SqlException ex) when (ex.Number == -2)
        {
            logger.LogWarning(ex, "Service Charge request timed out.");
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (SqlException ex) when (ex.Number == 1205)
        {
            return Failure<T>("Service Charge vừa được cập nhật. Vui lòng thử lại.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Service Charge request failed.");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }

    /// <summary>Mặc định lấy tháng/năm hiện tại theo múi giờ nghiệp vụ tại server.</summary>
    public Task<ActionResults<ServiceChargeDto>> GetPeriodAsync(int? nam, int? thang, CancellationToken ct) =>
        ExecuteResult(async _ =>
        {
            Require((nam is null && thang is null) || (nam is >= 1 and <= 9999 && thang is >= 1 and <= 12),
                ErrorMessagesCode.Common.InvalidInput);
            var today = Now();
            var rows = await data.GetPeriodsAsync(null, nam ?? today.Year, thang ?? today.Month, ct);
            Require(rows.Count <= 1, "Tháng này có nhiều kỳ Service Charge. Vui lòng kiểm tra dữ liệu.");
            return new ActionResults<ServiceChargeDto> { Data = rows.SingleOrDefault() };
        });

    public Task<ActionResults<ServiceChargeStaffPage>> GetStaffAsync(long id, int page, int pageSize, CancellationToken ct) =>
        ExecuteResult(async _ =>
        {
            Require(id > 0 && page > 0 && pageSize is >= 1 and <= 100, ErrorMessagesCode.Common.InvalidInput);
            return Success(await data.GetStaffAsync(id, page, pageSize, ct));
        });

    public Task<ActionResults<ServiceChargeRunResult>> AllocateAsync(long id, long kyChamCongId, string status, CancellationToken ct) =>
        ExecuteResult(async actor =>
        {
            Require(id > 0 && kyChamCongId > 0 && Statuses.Contains(status), ErrorMessagesCode.Common.InvalidInput);
            var rows = await data.GetPeriodsAsync(id, null, null, ct);
            var master = rows.SingleOrDefault() ?? throw new BusinessException("Không tìm thấy kỳ Service Charge.");
            // Theo hợp đồng procedure đã xác nhận: tham số tên KyChamCongId thực tế nhận master.KyLuong.
            Require(master.KyLuong == kyChamCongId, "Kỳ lương không khớp kỳ Service Charge.");
            Require(master.TrangThai == status, "Trạng thái Service Charge đã thay đổi. Vui lòng tải lại.");
            var output = await data.AllocateAsync(id, kyChamCongId, status, actor, ct);
            // Procedure này dùng 1 là thành công. Kể cả thất bại vẫn giữ nguyên Result/Msg cho giao diện.
            return new ActionResults<ServiceChargeRunResult> { IsResults = output.Result == 1, Message = output.Msg, Data = output };
        });

    /// <summary>Không có cấu hình trả data null để frontend mở chế độ tạo mới.</summary>
    public Task<ActionResults<ServiceChargeDto>> GetAsync(long kyLuong, CancellationToken ct) =>
        Execute(async _ =>
        {
            Require(kyLuong > 0, ErrorMessagesCode.Common.InvalidInput);
            var period = await payroll.GetAsync(kyLuong, null, null, ct)
                ?? throw new BusinessException("Không tìm thấy kỳ lương.");
            var rows = await data.GetByPayrollAsync(period.Id, ct);
            Require(rows.Count <= 1, "Kỳ lương có nhiều cấu hình Service Charge. Vui lòng kiểm tra dữ liệu trước khi chỉnh sửa.");
            return rows.SingleOrDefault();
        });

    // NUMERIC(12,2) có tối đa 10 chữ số phần nguyên và 2 chữ số thập phân.
    // Giữ nguyên null và số âm hợp lệ theo schema, từ chối giá trị buộc SQL làm tròn.
    private static bool ValidMoney(decimal? value) => value is null
        || value >= -9999999999.99m && value <= 9999999999.99m && decimal.Round(value.Value, 2) == value.Value;

    public Task<ActionResults<ServiceChargeDto>> SaveAsync(long? id, ServiceChargeInput input, CancellationToken ct) =>
        Execute(async actor =>
        {
            Require(input is not null && input.KyLuong > 0 && id is null or > 0
                && ValidMoney(input.QuyScThangTruoc) && ValidMoney(input.QuyScThang),
                ErrorMessagesCode.Common.InvalidInput);
            ct.ThrowIfCancellationRequested();
            return await uow.TransactionAsync(async () =>
            {
                // Dùng dữ liệu kỳ lương làm nguồn tháng/năm và giữ khóa trong giao dịch lưu cấu hình.
                var period = await payroll.GetAsync(input.KyLuong, null, null, ct, uow)
                    ?? throw new BusinessException("Không tìm thấy kỳ lương.");
                var now = Now();
                var row = id.HasValue
                    ? await data.GetForUpdateAsync(id.Value, uow, ct)
                        ?? throw new BusinessException("Không tìm thấy cấu hình Service Charge.")
                    : new ServiceChargeDto { TrangThai = "TEMPORATE", CreatedAt = now, CreatedBy = actor };
                Require(row.TrangThai is "TEMPORATE" or "FIXING", "Chỉ được sửa Service Charge ở TEMPORATE hoặc FIXING.");
                var expectedStatus = row.TrangThai;
                row.KyLuong = period.Id;
                row.Nam = period.Nam;
                row.Thang = period.Thang;
                row.QuyScThangTruoc = input.QuyScThangTruoc;
                row.QuyScThang = input.QuyScThang;
                if (id.HasValue) { row.UpdatedAt = now; row.UpdatedBy = actor; }
                return await data.SaveAsync(row, !id.HasValue, expectedStatus, uow, ct)
                    ?? throw new BusinessException("Service Charge vừa thay đổi. Vui lòng tải lại.");
            });
        });

    public Task<ActionResults<ServiceChargeDto>> ChangeStatusAsync(long id, string trangThai, CancellationToken ct) =>
        Execute(async actor =>
        {
            Require(id > 0 && Statuses.Contains(trangThai), ErrorMessagesCode.Common.InvalidInput);
            ct.ThrowIfCancellationRequested();
            return await uow.TransactionAsync(async () =>
            {
                var row = await data.GetForUpdateAsync(id, uow, ct)
                    ?? throw new BusinessException("Không tìm thấy cấu hình Service Charge.");
                // Yêu cầu gửi lại cùng trạng thái giữ nguyên audit của lần chuyển trước.
                if (row.TrangThai == trangThai) return row;
                var current = Array.IndexOf(Statuses, row.TrangThai);
                Require(current >= 0 && current + 1 == Array.IndexOf(Statuses, trangThai),
                    "Service Charge chỉ chuyển theo thứ tự TEMPORATE → FIXING → COMPLETE.");
                var expectedStatus = row.TrangThai;
                row.TrangThai = trangThai;
                row.UpdatedBy = actor;
                row.UpdatedAt = Now();
                return await data.SaveAsync(row, false, expectedStatus, uow, ct)
                    ?? throw new BusinessException("Service Charge vừa thay đổi. Vui lòng tải lại.");
            });
        });
}
