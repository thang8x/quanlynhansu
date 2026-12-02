using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.Overtime;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Overtime;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.Overtime;

public sealed class OvertimeService(OvertimeData data, IUnitOfWorks uow, IHttpContextAccessor context,
    IConfiguration config, ILogger<OvertimeService> logger, TimeProvider? timeProvider = null)
{
    private const string Regular = "00";
    private const string Supplemental = "01";
    private const string HodRequest = "02";
    private const string Forbidden = "OVERTIME_FORBIDDEN";
    private const string InvalidInput = ErrorMessagesCode.Common.InvalidInput;
    private static readonly TimeZoneInfo BusinessTimeZone =
        TimeZoneInfo.FindSystemTimeZoneById(KyChamCongConstants.BusinessTimeZone);

    public Task<ActionResults<OvertimePage>> GetPageAsync(OvertimeFilterInput input,
        int pageIndex, int pageSize, CancellationToken ct) =>
        Execute(async () =>
        {
            var scope = GetScope();
            Require(ValidOptionalCode(input.MaNhanVien, 6) && ValidOptionalCode(input.MaBoPhan, 2)
                && input.LoaiTangCa is null or Regular or Supplemental or HodRequest
                && ValidOptionalCode(input.TrangThai, 20)
                && (input.TuNgay == null || input.DenNgay == null || input.TuNgay <= input.DenNgay)
                && pageIndex >= PagingConstants.FirstPage && pageSize is >= 1 and <= PagingConstants.MaxPageSize,
                InvalidInput);

            var items = await data.ReadAsync(scope, null, input, (pageIndex - 1L) * pageSize, pageSize + 1, ct);
            return new OvertimePage(pageIndex, pageSize, items.Count > pageSize, items.Take(pageSize).ToArray());
        });

    public Task<ActionResults<OvertimeDto>> GetDetailAsync(long id, CancellationToken ct) =>
        Execute(async () =>
        {
            var scope = GetScope();
            Require(id > 0, InvalidInput);
            return (await data.ReadAsync(scope, id, new(), 0, 1, ct)).SingleOrDefault()
                ?? throw new BusinessException("OVERTIME_NOT_FOUND");
        });

    public Task<ActionResults<OvertimeSourceDto>> GetSupplementalSourceAsync(OvertimeSourceInput input,
        CancellationToken ct) =>
        Execute(async () =>
        {
            var scope = GetScope();
            Require(input.ChamCongNgayId is null or > 0 && input.KyChamCongId is null or > 0
                && ValidOptionalCode(input.MaNhanVien, 6)
                && (input.ChamCongNgayId.HasValue || (input.KyChamCongId.HasValue
                    && input.MaNhanVien != null && input.NgayChamCong.HasValue)), InvalidInput);
            return await data.ReadSupplementalSourceAsync(scope, input, ct)
                ?? throw new BusinessException("ATTENDANCE_NOT_FOUND");
        });

    public Task<ActionResults<OvertimeDto>> CreateRegularAsync(OvertimeDraftInput input, CancellationToken ct) =>
        CreateDraftAsync(input, Regular, ct);

    public Task<ActionResults<OvertimeDto>> CreateHodAsync(OvertimeDraftInput input, CancellationToken ct) =>
        CreateDraftAsync(input, HodRequest, ct);

    private Task<ActionResults<OvertimeDto>> CreateDraftAsync(OvertimeDraftInput input, string type,
        CancellationToken ct) =>
        Execute(async () =>
        {
            var principal = context.HttpContext?.User;
            var actor = context.RequireCurrentUserName(Forbidden);
            var actorEmployee = principal?.FindFirstValue(AuthenticationConstants.EmployeeClaim)?.Trim();
            Require(ValidCode(actorEmployee, 6), Forbidden);
            Require(type == HodRequest ? principal!.IsInRole(PermissionConstants.POLICY_HOD)
                : principal!.IsInRole(PermissionConstants.POLICY_STAFF) || principal.IsInRole(PermissionConstants.POLICY_HOD),
                Forbidden);

            var employee = input.MaNhanVien?.Trim() ?? (type == Regular ? actorEmployee : null);
            Require(ValidCode(employee, 6), InvalidInput);
            Require(type != Regular || string.Equals(employee, actorEmployee, StringComparison.Ordinal), Forbidden);
            Require(input.KyChamCongId > 0 && input.PhanCongCaId > 0 && input.RequestKey != Guid.Empty
                && input.LyDoTangCa?.Trim().Length is null or <= 2000, InvalidInput);

            var workDate = input.NgayLamViec.ToDateTime(TimeOnly.MinValue);
            Require(workDate >= new DateTime(1753, 1, 1) && workDate < DateTime.MaxValue.Date.AddDays(-1)
                && input.TuNgay >= workDate && input.DenNgay < workDate.AddDays(2)
                && input.DenNgay > input.TuNgay
                && input.TuNgay.Ticks % TimeSpan.TicksPerSecond == 0
                && input.DenNgay.Ticks % TimeSpan.TicksPerSecond == 0,
                "INVALID_TIME_RANGE");

            var activeStatus = config["XepCa:ActiveEmployeeStatus"] ?? config["HopDong:ActiveEmployeeStatus"];
            Require(activeStatus is { Length: 1 }, ErrorMessagesCode.XepCa.ConfigurationRequired);
            var now = TimeZoneInfo.ConvertTime((timeProvider ?? TimeProvider.System).GetUtcNow(), BusinessTimeZone).DateTime;
            var fingerprint = SHA256.HashData(JsonSerializer.SerializeToUtf8Bytes(new
            {
                Type = type, Employee = employee, ActorEmployee = actorEmployee,
                input.KyChamCongId, input.PhanCongCaId, input.NgayLamViec, input.TuNgay, input.DenNgay,
                Reason = input.LyDoTangCa?.Trim()
            }));

            ct.ThrowIfCancellationRequested();
            return await uow.TransactionAsync(async () =>
                await data.CreateDraftAsync(input, type, employee!, actorEmployee!, actor, activeStatus!, now, fingerprint, uow, ct)
                    ?? throw new BusinessException("OVERTIME_NOT_FOUND"));
        });

    private OvertimeScope GetScope()
    {
        var principal = context.HttpContext?.User;
        Require(principal?.Identity?.IsAuthenticated == true, Forbidden);
        var global = principal!.IsInRole(PermissionConstants.POLICY_ADMIN) || principal.IsInRole(PermissionConstants.POLICY_HR_STAFF);
        var hod = principal.IsInRole(PermissionConstants.POLICY_HOD);
        var employee = principal.FindFirstValue(AuthenticationConstants.EmployeeClaim)?.Trim();
        Require(global || ((hod || principal.IsInRole(PermissionConstants.POLICY_STAFF)) && ValidCode(employee, 6)),
            Forbidden);
        return new OvertimeScope(global, hod, global ? null : employee);
    }

    private static bool ValidOptionalCode(string? value, int length) => value == null || ValidCode(value.Trim(), length);

    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try
        {
            return Success(await action());
        }
        catch (BusinessException ex)
        {
            return Failure<T>(ex.Message);
        }
        catch (SqlException ex) when (ex.Number is 52600 or >= 52603 and <= 52610)
        {
            return Failure<T>(ex.Message);
        }
        catch (SqlException ex) when (ex.Number == 208 && ex.Message.Contains("NhanVienTangCaAudit", StringComparison.Ordinal))
        {
            return Failure<T>("OVERTIME_SCHEMA_REQUIRED");
        }
        catch (OperationCanceledException)
        {
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (SqlException ex) when (ex.Number == -2)
        {
            return Failure<T>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Overtime request failed.");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
