using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienCongViec;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NhanVienCongViec;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.NhanVienCongViec;

public class NhanVienCongViecServices(INhanVienCongViecData data, IUnitOfWorks uow, IHttpContextAccessor context, ILogger<NhanVienCongViecServices> logger) : INhanVienCongViecServices
{
    private const string NotFound = "NHAN_VIEN_CONG_VIEC_NOT_FOUND";
    public async Task<ActionResults<List<NhanVienCongViecDto>>> GetListAsync(string? maNhanVien, bool? isActive)
    {
        var code = string.IsNullOrWhiteSpace(maNhanVien) ? null : maNhanVien.Trim();
        if (code != null && !ValidCode(code, 6))
            return Failure<List<NhanVienCongViecDto>>(ErrorMessagesCode.Common.InvalidInput);
        try
        {
            return Success(await data.GetListAsync(code, isActive));
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<List<NhanVienCongViecDto>>(ErrorMessagesCode.NhanVien.JobAlreadyExists);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<List<NhanVienCongViecDto>>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<List<NhanVienCongViecDto>>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "NhanVienCongViec operation failed.");
            return Failure<List<NhanVienCongViecDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<NhanVienCongViecDto>> GetDetailAsync(long id)
    {
        if (id <= 0)
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InvalidInput);
        try
        {
            return await data.GetDetailAsync(id) is { } item ? Success(item) : Failure<NhanVienCongViecDto>(NotFound);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.NhanVien.JobAlreadyExists);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "NhanVienCongViec operation failed.");
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<NhanVienCongViecDto>> CreateAsync(NhanVienCongViecInput input)
    {
        return SaveAsync(null, input);
    }
    public Task<ActionResults<NhanVienCongViecDto>> UpdateAsync(long id, NhanVienCongViecInput input)
    {
        return SaveAsync(id, input);
    }
    private async Task<ActionResults<NhanVienCongViecDto>> SaveAsync(long? id, NhanVienCongViecInput input)
    {
        if (id <= 0 || input == null || !ValidCode(input.MaNhanVien?.Trim(), 6) || !ValidCode(input.MaBoPhan?.Trim(), 2) || !ValidCode(input.MaChucVu?.Trim(), 4) || (!string.IsNullOrWhiteSpace(input.MaNhanVienQuanLy)
            && !ValidCode(input.MaNhanVienQuanLy.Trim(), 6)) || (input.NgayBoNhiem.HasValue
            && input.NgayKetThuc.HasValue
            && input.NgayKetThuc.Value.Date < input.NgayBoNhiem.Value.Date))
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InvalidInput);
        var userName = context.CurrentUserName();
        if (userName == null)
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InvalidCurrentUser);
        var normalized = new NhanVienCongViecInput
        {
            MaNhanVien = input.MaNhanVien!.Trim(),
            MaBoPhan = input.MaBoPhan!.Trim(),
            MaChucVu = input.MaChucVu!.Trim(),
            NgayBoNhiem = input.NgayBoNhiem?.Date,
            NgayKetThuc = input.NgayKetThuc?.Date,
            MaNhanVienQuanLy = string.IsNullOrWhiteSpace(input.MaNhanVienQuanLy) ? null : input.MaNhanVienQuanLy.Trim(),
            IsActive = input.IsActive
        };
        try
        {
            await uow.BeginTransactionAsync();
            ActionResults<NhanVienCongViecDto> transactionResult1;
            try
            {
                var item = id.HasValue ? await data.UpdateAsync(id.Value, normalized, userName, uow) : await data.InsertAsync(normalized, userName, uow);
                transactionResult1 = item == null ? Failure<NhanVienCongViecDto>(id.HasValue ? NotFound : "NHAN_VIEN_CONG_VIEC_CREATE_FAILED") : Success(item);
                if (transactionResult1.IsResults)
                {
                    await uow.CommitAsync();
                }
            }
            catch
            {
                try
                {
                    await uow.RollbackAsync();
                }
                catch
                {
                    // Preserve the original operation/commit exception.
                }

                throw;
            }

            if (!transactionResult1.IsResults)
            {
                await uow.RollbackAsync();
            }

            return transactionResult1;
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.NhanVien.JobAlreadyExists);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "NhanVienCongViec operation failed.");
            return Failure<NhanVienCongViecDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(long id)
    {
        if (id <= 0)
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        try
        {
            await uow.BeginTransactionAsync();
            ActionResults<bool> transactionResult2;
            try
            {
                transactionResult2 = await data.DeleteAsync(id, uow) == 0 ? Failure<bool>(NotFound) : Success(true);
                if (transactionResult2.IsResults)
                {
                    await uow.CommitAsync();
                }
            }
            catch
            {
                try
                {
                    await uow.RollbackAsync();
                }
                catch
                {
                    // Preserve the original operation/commit exception.
                }

                throw;
            }

            if (!transactionResult2.IsResults)
            {
                await uow.RollbackAsync();
            }

            return transactionResult2;
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<bool>(ErrorMessagesCode.NhanVien.JobAlreadyExists);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<bool>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "NhanVienCongViec operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
