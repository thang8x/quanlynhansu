using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    public async Task<ActionResults<YeuCauDoiCaDto>> DoiCaAsync(long idCaYeuCauDoi, long idCaDuocDoi, string? lyDoDoiCa = null,
        DateTime? expectedUpdatedAtA = null, DateTime? expectedUpdatedAtB = null)
    {
        try
        {
            if (idCaYeuCauDoi <= 0 || idCaDuocDoi <= 0)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.InvalidInput);
            }
            if (idCaYeuCauDoi == idCaDuocDoi)
            {
                throw new BusinessException(DoiCaConstants.SameAssignment);
            }
            if (lyDoDoiCa != null && lyDoDoiCa.Length > 500)
            {
                throw new BusinessException(ErrorMessagesCode.XepCa.InvalidInput);
            }
            var user = context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var actorEmployee = GetSwapActorEmployee();
            await uow.BeginTransactionAsync();
            YeuCauDoiCaDto result;
            try
            {
                result = await ExecuteSwapAsync(idCaYeuCauDoi, idCaDuocDoi, user, actorEmployee, lyDoDoiCa,
                    expectedUpdatedAtA, expectedUpdatedAtB);
                await uow.CommitAsync();
            }
            catch
            {
                try
                {
                    await uow.RollbackAsync();
                }
                catch (Exception rollbackError)
                {
                    logger.LogError(rollbackError, "Shift swap rollback failed");
                }
                throw;
            }
            return new() { Data = result };
        }
        catch (BusinessException ex)
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Shift swap failed for {IdA} and {IdB}", idCaYeuCauDoi, idCaDuocDoi);
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    private string GetSwapActorEmployee()
    {
        foreach (var claim in Principal.Claims)
        {
            if (string.Equals(claim.Type, "MaNhanVien", StringComparison.OrdinalIgnoreCase))
            {
                var value = claim.Value.Trim();
                if (value.Length > 0 && value.Length <= 6)
                {
                    return value;
                }
            }
        }
        throw new BusinessException(ErrorMessagesCode.XepCa.Forbidden);
    }

    private async Task<YeuCauDoiCaDto> ExecuteSwapAsync(long idA, long idB, string user, string actor, string? reason,
        DateTime? expectedA, DateTime? expectedB)
    {
        var originals = await data.GetSwapSchedulesAsync(idA, idB, uow);
        SwapScheduleRow? originalA = null;
        SwapScheduleRow? originalB = null;
        var countA = 0;
        var countB = 0;
        foreach (var row in originals)
        {
            if (row.Id == idA)
            {
                originalA = row;
                countA++;
            }
            if (row.Id == idB)
            {
                originalB = row;
                countB++;
            }
        }
        if (countA != 1 || countB != 1 || originalA == null || originalB == null)
        {
            throw new BusinessException(DoiCaConstants.NotFound);
        }
        ValidateSwapVersion(originalA, expectedA);
        ValidateSwapVersion(originalB, expectedB);
        ValidateSwapPair(originalA, originalB);
        var newA = BuildSwapCandidate(originalA, originalB);
        var newB = BuildSwapCandidate(originalB, originalA);
        var schedules = await data.GetSwapEmployeeSchedulesAsync(originalA.MaNhanVien, originalB.MaNhanVien, uow);
        var after = BuildSwapSimulation(schedules, newA, newB);
        var leaves = await data.GetSwapLeavesAsync(originalA.MaNhanVien, originalB.MaNhanVien, uow);
        ValidateSwapLeaveDates(newA, leaves);
        ValidateSwapLeaveDates(newB, leaves);
        //ValidateSwapOverlap(newA, after);
        //ValidateSwapOverlap(newB, after);
        ValidateSwapWorkWeeks(originalA, originalB, after);

        if (string.IsNullOrWhiteSpace(originalA.MaBoPhan) || string.IsNullOrWhiteSpace(originalB.MaBoPhan))
        {
            throw new BusinessException(DoiCaConstants.ConfigurationRequired);
        }
        var demands = await data.GetSwapDemandsAsync(originalA.MaBoPhan, originalB.MaBoPhan, uow);
        var staffing = await data.GetSwapStaffingSchedulesAsync(originalA.MaBoPhan, originalB.MaBoPhan,
            originalA.NgayLamViec, originalB.NgayLamViec, uow);
        var staffingAfter = BuildSwapSimulation(staffing, newA, newB);
        ValidateSwapStaffing(originalA, demands, staffingAfter);
        ValidateSwapStaffing(originalB, demands, staffingAfter);
        ValidateSwapStaffing(newA, demands, staffingAfter);
        ValidateSwapStaffing(newB, demands, staffingAfter);

        var updatedA = await data.UpdateSwapScheduleAsync(ToSwapUpdate(newA), originalA.NgayLamViec, user, uow);
        if (updatedA != 1)
        {
            throw new BusinessException(DoiCaConstants.UpdateFailed);
        }
        var updatedB = await data.UpdateSwapScheduleAsync(ToSwapUpdate(newB), originalB.NgayLamViec, user, uow);
        if (updatedB != 1)
        {
            throw new BusinessException(DoiCaConstants.UpdateFailed);
        }
        var history = new YeuCauDoiCaDto
        {
            NgayLamViecCu = originalA.NgayLamViec,
            NgayLamViec = newA.NgayLamViec,
            MaNhanVienYeuCau = originalA.MaNhanVien,
            MaNhanVienDoi = originalB.MaNhanVien,
            MaCaCu = originalA.MaCa,
            MaCaMoi = newA.MaCa,
            LyDo = reason,
            TrangThai = DoiCaConstants.Completed,
            NguoiDuyet = actor
        };
        var saved = await data.InsertCompletedSwapAsync(history, user, uow);
        if (saved == null)
        {
            throw new BusinessException(DoiCaConstants.UpdateFailed);
        }
        saved.TruocDoi = new List<SwapScheduleRow> { originalA, originalB };
        saved.SauDoi = new List<SwapScheduleRow> { newA, newB };
        return saved;
    }
}


