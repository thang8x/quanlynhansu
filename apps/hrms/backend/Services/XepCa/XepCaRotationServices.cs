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
    public async Task<ActionResults<LichXoayCaResultDto>> CreateLichXoayCaAsync(LichXoayCaInput input)
    {
        try
        {
            if (input == null)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.InvalidInput);
            }

            if (!Annotations(input))
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.InvalidInput);
            }

            input.MaBoPhan = input.MaBoPhan.Trim();
            if (!ValidCode(input.MaBoPhan, 2))
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.InvalidInput);
            }

            if (input.TuNgay.Year < 1753)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidWeek);
            }

            if (input.DenNgay.Year >= 9999)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidWeek);
            }

            if (input.TuNgay.DayOfWeek != DayOfWeek.Monday)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidWeek);
            }

            if (input.DenNgay.DayOfWeek != DayOfWeek.Sunday)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidWeek);
            }

            var soNgayGiuaHaiMoc = input.DenNgay.DayNumber - input.TuNgay.DayNumber;
            if (soNgayGiuaHaiMoc != 6)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationInvalidWeek);
            }

            // Schedule dates use the hospital's UTC+7 calendar, independent of host timezone.
       
            var today = DateOnly.FromDateTime((timeProvider ?? TimeProvider.System).GetUtcNow().ToOffset(TimeSpan.FromHours(7)).DateTime);
            if (today > input.DenNgay)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationPastWeek);
            }
            if (today >= input.TuNgay && today <= input.DenNgay)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.RotationCurrentWeek);
            }

            var user = context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var activeStatus = ActiveStatus;
            // Phase 1 requires an authenticated caller; HOD role/department policy belongs to Phase 2.
            await uow.BeginTransactionAsync();
            LichXoayCaResultDto result;
            try
            {
                DateTime fromDate = input.TuNgay.ToDateTime(TimeOnly.MinValue);
                DateTime toDate = input.DenNgay.ToDateTime(TimeOnly.MinValue);
                var employees = await data.GetRotationEmployeesAsync(input.MaBoPhan, fromDate,toDate, activeStatus, uow);
                Require(employees.Count > 0, ErrorMessagesCode.XepCa.RotationNoEmployees);
                var shifts = await data.GetRotationShiftsAsync(input.MaBoPhan, uow);
                var demands = await data.GetRotationDemandAsync(input.MaBoPhan, fromDate, toDate, uow);
                var fixedShifts = await data.GetRotationFixedShiftsAsync(input.MaBoPhan, fromDate, toDate, uow);
                var employeeCodes = employees.Select(employee => employee.MaNhanVien.Trim()).ToHashSet(StringComparer.Ordinal);
                var eligibleFixedShifts = new List<RotationFixedShift>();
                foreach (var fixedShift in fixedShifts)
                {
                    if (employeeCodes.Contains(fixedShift.MaNhanVien.Trim()))
                    {
                        eligibleFixedShifts.Add(fixedShift);
                    }
                }
                var existing = await data.GetRotationExistingAsync(input.MaBoPhan, fromDate, toDate, uow);
                result = WeeklyRotationPlanner.Create(input, employees, shifts, demands, eligibleFixedShifts, existing);
                if (result.PhanCong.Count > 0)
                {
                    var saved = await data.SaveRotationAsync(JsonSerializer.Serialize(result.PhanCong), input.MaBoPhan, user, uow);
                    Require(saved.Count == result.PhanCong.Count, ErrorMessagesCode.XepCa.RotationSaveFailed);
                    result.PhanCong = saved;
                }
                await uow.CommitAsync();
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch { /* Preserve the planning/save/commit exception. */ }
                throw;
            }
            return new ActionResults<LichXoayCaResultDto> { Data = result };
        }
        catch (BusinessException ex)
        {
            return new ActionResults<LichXoayCaResultDto> { IsResults = false, Message = ex.Message };
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.BusinessRule && ex.Message.StartsWith(ErrorMessagesCode.XepCa.RotationPrefix, StringComparison.Ordinal))
        {
            return new ActionResults<LichXoayCaResultDto> { IsResults = false, Message = ex.Message };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Weekly rotation planning failed");
            return new ActionResults<LichXoayCaResultDto> { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }
}

