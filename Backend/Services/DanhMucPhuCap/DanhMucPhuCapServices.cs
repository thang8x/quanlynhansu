using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DanhMucPhuCap;
using HrmsApi.Repositories;
using HrmsApi.Repositories.DanhMucPhuCap;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.DanhMucPhuCap;

public class DanhMucPhuCapServices(IDanhMucPhuCapData data, IUnitOfWorks uow, ILogger<DanhMucPhuCapServices> logger) : IDanhMucPhuCapServices
{
    private readonly IDanhMucPhuCapData _data = data;
    private readonly IUnitOfWorks _uow = uow;
    private readonly ILogger<DanhMucPhuCapServices> _logger = logger;
    // Printable ASCII avoids lossy conversion when writing SQL char codes.
    public async Task<ActionResults<List<DanhMucPhuCapDto>>> GetListAsync(string? keyword)
    {
        try
        {
            return Success(await _data.GetListAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim()));
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<List<DanhMucPhuCapDto>>(ErrorMessagesCode.DanhMucPhuCap.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<List<DanhMucPhuCapDto>>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<List<DanhMucPhuCapDto>>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<List<DanhMucPhuCapDto>>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "DanhMucPhuCap operation failed.");
            return Failure<List<DanhMucPhuCapDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<DanhMucPhuCapDto>> GetDetailAsync(string maPhuCap)
    {
        var key = maPhuCap?.Trim();
        if (!ValidCode(key, 5))
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            DanhMucPhuCapDto? item = await _data.GetDetailAsync(key!);
            return item == null ? Failure<DanhMucPhuCapDto>(ErrorMessagesCode.DanhMucPhuCap.NotFound) : Success(item);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.DanhMucPhuCap.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "DanhMucPhuCap operation failed.");
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<DanhMucPhuCapDto>> CreateAsync(DanhMucPhuCapInput input)
    {
        return SaveAsync(input, false);
    }

    public Task<ActionResults<DanhMucPhuCapDto>> UpdateAsync(DanhMucPhuCapInput input)
    {
        return SaveAsync(input, true);
    }

    private async Task<ActionResults<DanhMucPhuCapDto>> SaveAsync(DanhMucPhuCapInput input, bool update)
    {
        var key = input?.MaPhuCap?.Trim();
        if (input == null || !ValidCode(key, 5) || string.IsNullOrWhiteSpace(input.TenPhuCap) || input.TenPhuCap.Trim().Length > 100 || !ValidCode(input.LoaiTinh?.Trim(), 1))
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        var normalized = new DanhMucPhuCapInput
        {
            MaPhuCap = key,
            TenPhuCap = input.TenPhuCap.Trim(),
            LoaiTinh = input.LoaiTinh.Trim(),
            DonViThoiGian = input.DonViThoiGian,
        };
        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<DanhMucPhuCapDto> transactionResult1;
            try
            {
                var count = update ? await _data.UpdateAsync(normalized, _uow) : await _data.InsertAsync(normalized, _uow);
                transactionResult1 = count == 0 ? Failure<DanhMucPhuCapDto>(ErrorMessagesCode.DanhMucPhuCap.NotFound) : Success(new DanhMucPhuCapDto { MaPhuCap = normalized.MaPhuCap, TenPhuCap = normalized.TenPhuCap, LoaiTinh = normalized.LoaiTinh, DonViThoiGian = normalized.DonViThoiGian });
                if (transactionResult1.IsResults)
                {
                    await _uow.CommitAsync();
                }
            }
            catch
            {
                try
                {
                    await _uow.RollbackAsync();
                }
                catch
                {
                    // Preserve the original operation/commit exception.
                }

                throw;
            }

            if (!transactionResult1.IsResults)
            {
                await _uow.RollbackAsync();
            }

            return transactionResult1;
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.DanhMucPhuCap.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "DanhMucPhuCap operation failed.");
            return Failure<DanhMucPhuCapDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(string maPhuCap)
    {
        var key = maPhuCap?.Trim();
        if (!ValidCode(key, 5))
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<bool> transactionResult2;
            try
            {
                transactionResult2 = await _data.DeleteAsync(key!, _uow) == 0 ? Failure<bool>(ErrorMessagesCode.DanhMucPhuCap.NotFound) : Success(true);
                if (transactionResult2.IsResults)
                {
                    await _uow.CommitAsync();
                }
            }
            catch
            {
                try
                {
                    await _uow.RollbackAsync();
                }
                catch
                {
                    // Preserve the original operation/commit exception.
                }

                throw;
            }

            if (!transactionResult2.IsResults)
            {
                await _uow.RollbackAsync();
            }

            return transactionResult2;
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<bool>(ErrorMessagesCode.DanhMucPhuCap.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<bool>(ErrorMessagesCode.Common.DeleteConflict);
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
            _logger.LogError(ex, "DanhMucPhuCap operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
