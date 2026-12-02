using System.Data.SqlTypes;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    public async Task<ActionResults<PhanCongCaManualResultDto>> SavePhanCongCaManualAsync(
        IReadOnlyList<PhanCongCaManualInput> danhSach, CancellationToken cancellationToken = default)
    {
        try
        {
            var user = context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, KyChamCongConstants.ActorMaxLength);
            var rows = ValidateManualAssignments(danhSach);
            cancellationToken.ThrowIfCancellationRequested();
            await uow.BeginTransactionAsync();
            try
            {
                var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
                    (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).DateTime;
                var saved = await data.SavePhanCongCaManualAsync(rows, user, now, uow, cancellationToken);
                Require(saved.Count == rows.Count, ManualAssignmentConstants.SaveFailed);
                for (int index = 0; index < rows.Count; index++)
                {
                    var row = rows[index];
                    var result = saved[index];
                    Require(result.ViTri == index && result.Id > 0
                        && (!row.Id.HasValue || result.Id == row.Id)
                        && result.MaNhanVien == row.MaNhanVien && result.MaCa == row.MaCa
                        && DateOnly.FromDateTime(result.NgayLamViec) == row.NgayLamViec
                        && result.ThaoTac == (row.Id.HasValue ? ManualAssignmentConstants.Update : ManualAssignmentConstants.Insert),
                        ManualAssignmentConstants.SaveFailed);
                }
                cancellationToken.ThrowIfCancellationRequested();
                await uow.CommitAsync();
                return new()
                {
                    Data = new()
                    {
                        TongSo = saved.Count,
                        SoThemMoi = rows.Count(row => !row.Id.HasValue),
                        SoCapNhat = rows.Count(row => row.Id.HasValue),
                        DanhSach = saved
                    }
                };
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch (Exception rollbackError) { logger.LogError(rollbackError, "Manual assignment rollback failed"); }
                throw;
            }
        }
        catch (OperationCanceledException) { throw; }
        catch (BusinessException ex) { return new() { IsResults = false, Message = ex.Message }; }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.BusinessRule && ManualAssignmentConstants.IsBusinessError(ex.Message))
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.Duplicate };
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return new() { IsResults = false, Message = ManualAssignmentConstants.InvalidReference };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Manual assignment failed");
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    private static List<PhanCongCaManualInput> ValidateManualAssignments(IReadOnlyList<PhanCongCaManualInput>? input)
    {
        Require(input is { Count: > 0 and <= ManualAssignmentConstants.MaxRows }, ErrorMessagesCode.XepCa.InvalidInput);
        var rows = new List<PhanCongCaManualInput>(input!.Count);
        var ids = new HashSet<long>();
        var employeeDates = new HashSet<(string, DateOnly)>();
        foreach (var item in input)
        {
            if (item is null) throw new BusinessException(ErrorMessagesCode.XepCa.InvalidInput);
            var row = new PhanCongCaManualInput
            {
                Id = item.Id,
                NgayLamViec = item.NgayLamViec,
                MaNhanVien = ManualCode(item.MaNhanVien, XepCaConstants.EmployeeCodeLength, true)!,
                MaCa = ManualCode(item.MaCa, XepCaConstants.ShiftCodeLength, true)!,
                MaBoPhan = ManualCode(item.MaBoPhan, XepCaConstants.DepartmentCodeLength, false),
                MaChucVu = ManualCode(item.MaChucVu, XepCaConstants.PositionCodeLength, false),
                ThoiGianBatDau = DateTime.SpecifyKind(item.ThoiGianBatDau, DateTimeKind.Unspecified),
                ThoiGianKetThuc = DateTime.SpecifyKind(item.ThoiGianKetThuc, DateTimeKind.Unspecified)
            };
            Require(row.Id is null || (row.Id > 0 && ids.Add(row.Id.Value)), ErrorMessagesCode.XepCa.InvalidInput);
            Require(employeeDates.Add((row.MaNhanVien, row.NgayLamViec)), ErrorMessagesCode.XepCa.Duplicate);
            Require(ManualTime(row.ThoiGianBatDau) && ManualTime(row.ThoiGianKetThuc)
                && DateOnly.FromDateTime(row.ThoiGianBatDau) == row.NgayLamViec
                && row.ThoiGianKetThuc >= row.ThoiGianBatDau, ErrorMessagesCode.XepCa.InvalidInput);
            rows.Add(row);
        }
        return rows;
    }

    private static string? ManualCode(string? value, int maxLength, bool required)
    {
        value = string.IsNullOrWhiteSpace(value) ? null : value.Trim().ToUpperInvariant();
        Require((!required && value is null) || ValidCode(value, maxLength), ErrorMessagesCode.XepCa.InvalidInput);
        return value;
    }

    private static bool ManualTime(DateTime value) => value >= SqlDateTime.MinValue.Value
        && value <= SqlDateTime.MaxValue.Value && value.Ticks % TimeSpan.TicksPerSecond == 0;
}
