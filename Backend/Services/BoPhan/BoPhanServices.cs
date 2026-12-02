using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BoPhan;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BoPhan;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.BoPhan;

public class BoPhanServices(IBoPhanData data, IUnitOfWorks uow, ILogger<BoPhanServices> logger) : IBoPhanServices
{
    private readonly IBoPhanData _data = data;
    private readonly IUnitOfWorks _uow = uow;
    private readonly ILogger<BoPhanServices> _logger = logger;
    // Printable ASCII avoids lossy conversion when writing SQL char codes.
    public async Task<ActionResults<List<BoPhanDto>>> GetListAsync(string? keyword)
    {
        try
        {
            return Success(await _data.GetListAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim()));
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<List<BoPhanDto>>(ErrorMessagesCode.BoPhan.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<List<BoPhanDto>>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<List<BoPhanDto>>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<List<BoPhanDto>>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "BoPhan operation failed.");
            return Failure<List<BoPhanDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<BoPhanDto>> GetDetailAsync(string maBoPhan)
    {
        var key = maBoPhan?.Trim();
        if (!ValidCode(key, 2))
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            BoPhanDto? item = await _data.GetDetailAsync(key!);
            return item == null ? Failure<BoPhanDto>(ErrorMessagesCode.BoPhan.NotFound) : Success(item);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.BoPhan.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "BoPhan operation failed.");
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<BoPhanDto>> CreateAsync(BoPhanInput input)
    {
        return SaveAsync(input, false);
    }

    public Task<ActionResults<BoPhanDto>> UpdateAsync(BoPhanInput input)
    {
        return SaveAsync(input, true);
    }

    private async Task<ActionResults<BoPhanDto>> SaveAsync(BoPhanInput input, bool update)
    {
        var key = input?.MaBoPhan?.Trim();
        if (input == null || !ValidCode(key, 2) || string.IsNullOrWhiteSpace(input.TenBoPhan) || input.TenBoPhan.Trim().Length > 50 || (!string.IsNullOrWhiteSpace(input.TruongBoPhan)
            && !ValidCode(input.TruongBoPhan.Trim(), 6)))
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        var normalized = new BoPhanInput
        {
            MaBoPhan = key,
            TenBoPhan = input.TenBoPhan.Trim(),
            TruongBoPhan = string.IsNullOrWhiteSpace(input.TruongBoPhan) ? null : input.TruongBoPhan.Trim(),
        };
        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<BoPhanDto> transactionResult1;
            try
            {
                var count = update ? await _data.UpdateAsync(normalized, _uow) : await _data.InsertAsync(normalized, _uow);
                transactionResult1 = count == 0 ? Failure<BoPhanDto>(ErrorMessagesCode.BoPhan.NotFound) : Success(new BoPhanDto { MaBoPhan = normalized.MaBoPhan, TenBoPhan = normalized.TenBoPhan, TruongBoPhan = normalized.TruongBoPhan });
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
            return Failure<BoPhanDto>(ErrorMessagesCode.BoPhan.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "BoPhan operation failed.");
            return Failure<BoPhanDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(string maBoPhan)
    {
        var key = maBoPhan?.Trim();
        if (!ValidCode(key, 2))
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<bool> transactionResult2;
            try
            {
                transactionResult2 = await _data.DeleteAsync(key!, _uow) == 0 ? Failure<bool>(ErrorMessagesCode.BoPhan.NotFound) : Success(true);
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
            return Failure<bool>(ErrorMessagesCode.BoPhan.Duplicate);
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
            _logger.LogError(ex, "BoPhan operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
