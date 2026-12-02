using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.CauHinhPhuCapChucVu;
using HrmsApi.Repositories;
using HrmsApi.Repositories.CauHinhPhuCapChucVu;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.CauHinhPhuCapChucVu;

public class CauHinhPhuCapChucVuServices(
    ICauHinhPhuCapChucVuData data,
    IUnitOfWorks uow,
    IHttpContextAccessor httpContext,
    ILogger<CauHinhPhuCapChucVuServices> logger) : ICauHinhPhuCapChucVuServices
{
    private bool ValidInput(CauHinhPhuCapChucVuInput input, bool update)
    {
        if (input == null || (update && input.Id <= 0))
            return false;

        return (input.MaBoPhan == null || ValidCode(input.MaBoPhan, 2))
            && ValidCode(input.MaChucVu, 4)
            && ValidCode(input.MaPhuCap, 5)
            && ValidCode(input.LoaiApDung, 1)
            && input.SoTien >= 0 && input.SoTien <= 9999999999999999.99m
            && input.TyLe >= 0 && input.TyLe <= 9999.9999m
            && (input.MucTinh == null || ValidCode(input.MucTinh, 1))
            && input.NgayHieuLuc != default
            && (!input.NgayHetHieuLuc.HasValue || input.NgayHetHieuLuc.Value >= input.NgayHieuLuc)
            && (input.GhiChu == null || input.GhiChu.Length <= 500);
    }

    private string Actor() => httpContext.RequireCurrentUserName(
        ErrorMessagesCode.Common.InvalidCurrentUser, 50);

    private static void Normalize(CauHinhPhuCapChucVuInput input)
    {
        input.MaBoPhan = string.IsNullOrWhiteSpace(input.MaBoPhan) ? null : input.MaBoPhan.Trim();
        input.MaChucVu = input.MaChucVu.Trim();
        input.MaPhuCap = input.MaPhuCap.Trim();
        input.LoaiApDung = input.LoaiApDung.Trim();
        input.MucTinh = string.IsNullOrWhiteSpace(input.MucTinh) ? null : input.MucTinh.Trim();
        input.GhiChu = string.IsNullOrWhiteSpace(input.GhiChu) ? null : input.GhiChu.Trim();
    }

    public async Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> GetListAsync(string? keyword)
    {
        try { return Success(await data.GetListAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim())); }
        catch (Exception ex) { logger.LogError(ex, "CauHinhPhuCapChucVu list operation failed."); return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InternalError); }
    }

    public async Task<ActionResults<CauHinhPhuCapChucVuDto>> GetDetailAsync(long id)
    {
        if (id <= 0) return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.Common.InvalidInput);
        try
        {
            var item = await data.GetDetailAsync(id);
            return item == null
                ? Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.CauHinhPhuCapChucVu.NotFound)
                : Success(item);
        }
        catch (Exception ex) { logger.LogError(ex, "CauHinhPhuCapChucVu detail operation failed."); return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.Common.InternalError); }
    }

    public async Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> GetByDepartmentAsync(string maBoPhan)
    {
        maBoPhan = maBoPhan?.Trim() ?? "";
        if (!ValidCode(maBoPhan, 2)) return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InvalidInput);
        try { return Success(await data.GetByDepartmentAsync(maBoPhan)); }
        catch (Exception ex) { logger.LogError(ex, "CauHinhPhuCapChucVu department search failed."); return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InternalError); }
    }

    public async Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> GetByPositionAsync(string maChucVu)
    {
        maChucVu = maChucVu?.Trim() ?? "";
        if (!ValidCode(maChucVu, 4)) return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InvalidInput);
        try { return Success(await data.GetByPositionAsync(maChucVu)); }
        catch (Exception ex) { logger.LogError(ex, "CauHinhPhuCapChucVu position search failed."); return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InternalError); }
    }

    public async Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> ApplyHopDongAsync(ApplyHopDongPhuCapInput input)
    {
        if (input == null)
            return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InvalidInput);

        var department = string.IsNullOrWhiteSpace(input.MaBoPhan) ? "00" : input.MaBoPhan.Trim();
        var position = input.MaChucVu?.Trim() ?? "";
        var effectiveDate = input.NgayApDung?.Date ?? DateTime.UtcNow.Date;
        if (!ValidCode(department, 2) || !ValidCode(position, 4))
            return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InvalidInput);

        try { return Success(await data.ApplyHopDongAsync(department, position, effectiveDate)); }
        catch (Exception ex) { logger.LogError(ex, "ApplyHopDong allowance lookup failed."); return Failure<List<CauHinhPhuCapChucVuDto>>(ErrorMessagesCode.Common.InternalError); }
    }

    public Task<ActionResults<CauHinhPhuCapChucVuDto>> CreateAsync(CauHinhPhuCapChucVuInput input)
        => SaveAsync(input, false);

    public Task<ActionResults<CauHinhPhuCapChucVuDto>> UpdateAsync(CauHinhPhuCapChucVuInput input)
        => SaveAsync(input, true);

    private async Task<ActionResults<CauHinhPhuCapChucVuDto>> SaveAsync(CauHinhPhuCapChucVuInput input, bool update)
    {
        if (!ValidInput(input, update))
            return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.Common.InvalidInput);

        Normalize(input);
        try
        {
            await uow.BeginTransactionAsync();
            var actor = Actor();
            long id = input.Id;
            if (update)
            {
                if (await data.UpdateAsync(input, actor, uow) == 0)
                {
                    await uow.RollbackAsync();
                    return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.CauHinhPhuCapChucVu.NotFound);
                }
            }
            else
            {
                id = await data.InsertAsync(input, actor, uow);
                if (id <= 0)
                {
                    await uow.RollbackAsync();
                    return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.CauHinhPhuCapChucVu.Duplicate);
                }
            }

            await uow.CommitAsync();
            var result = await data.GetDetailAsync(id);
            return result == null
                ? Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.CauHinhPhuCapChucVu.NotFound)
                : Success(result);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            await uow.RollbackAsync();
            return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.CauHinhPhuCapChucVu.Duplicate);
        }
        catch (Exception ex)
        {
            await uow.RollbackAsync();
            logger.LogError(ex, "CauHinhPhuCapChucVu save operation failed.");
            return Failure<CauHinhPhuCapChucVuDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(long id)
    {
        if (id <= 0) return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        try
        {
            await uow.BeginTransactionAsync();
            var count = await data.DeleteAsync(id, uow);
            if (count == 0)
            {
                await uow.RollbackAsync();
                return Failure<bool>(ErrorMessagesCode.CauHinhPhuCapChucVu.NotFound);
            }
            await uow.CommitAsync();
            return Success(true);
        }
        catch (Exception ex)
        {
            await uow.RollbackAsync();
            logger.LogError(ex, "CauHinhPhuCapChucVu delete operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
