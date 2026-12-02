using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using System.Text.RegularExpressions;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.MasterCode;
using HrmsApi.Repositories;
using HrmsApi.Repositories.MasterCode;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.MasterCode;

public partial class MasterCodeServices(IMasterCodeData data, IUnitOfWorks uow, ILogger<MasterCodeServices> logger) : IMasterCodeServices
{
    private readonly IMasterCodeData _data = data;
    private readonly IUnitOfWorks _uow = uow;
    private readonly ILogger<MasterCodeServices> _logger = logger;
    // XX gồm 2 chữ in hoa/chữ số; hậu tố gồm đúng 3 chữ số, giữ nguyên số 0 đầu.
    private static bool ValidKey(string? value)
    {
        return value != null && MyRegex().IsMatch(value);
    }

    private static bool ValidCategory(string? value)
    {
        return value != null && Regex.IsMatch(value, @"\A[A-Z0-9]{2}\z");
    }

    public async Task<ActionResults<List<MasterCodeDto>>> GetListAsync(string phanLoai, string? keyword)
    {
        // Bắt buộc phân loại để combobox không nhận nhầm dữ liệu từ nhóm khác.
        if (!ValidCategory(phanLoai))
        {
            return Failure<List<MasterCodeDto>>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            return Success(await _data.GetListAsync(phanLoai, string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim()));
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeDuplicate or SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<List<MasterCodeDto>>(ErrorMessagesCode.MasterCodeErrors.Duplicate);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeReferenceConflict or SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<List<MasterCodeDto>>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated)
        {
            return Failure<List<MasterCodeDto>>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            // Không đưa SQL exception hoặc thông tin hệ thống ra client.
            _logger.LogError(ex, "MasterCode operation failed.");
            return Failure<List<MasterCodeDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<MasterCodeDto>> GetDetailAsync(string maKey)
    {
        if (!ValidKey(maKey))
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            MasterCodeDto? item = await _data.GetDetailAsync(maKey);
            return item == null ? Failure<MasterCodeDto>(ErrorMessagesCode.MasterCodeErrors.NotFound) : Success(item);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeDuplicate or SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.MasterCodeErrors.Duplicate);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeReferenceConflict or SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated)
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            // Không đưa SQL exception hoặc thông tin hệ thống ra client.
            _logger.LogError(ex, "MasterCode operation failed.");
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<MasterCodeDto>> CreateAsync(MasterCodeInput input)
    {
        return SaveAsync(input, false);
    }

    public Task<ActionResults<MasterCodeDto>> UpdateAsync(MasterCodeInput input)
    {
        return SaveAsync(input, true);
    }

    private async Task<ActionResults<MasterCodeDto>> SaveAsync(MasterCodeInput input, bool update)
    {
        if (input == null || !ValidKey(input.MaKey) || string.IsNullOrWhiteSpace(input.TenGiaTri))
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        var normalized = new MasterCodeInput
        {
            MaKey = input.MaKey,
            TenGiaTri = input.TenGiaTri.Trim()
        };
        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<MasterCodeDto> transactionResult1;
            try
            {
                var count = update ? await _data.UpdateAsync(normalized, _uow) : await _data.InsertAsync(normalized, _uow);
                transactionResult1 = count == 0 ? Failure<MasterCodeDto>(ErrorMessagesCode.MasterCodeErrors.NotFound) : Success(new MasterCodeDto { MaKey = normalized.MaKey, TenGiaTri = normalized.TenGiaTri });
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
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeDuplicate or SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.MasterCodeErrors.Duplicate);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeReferenceConflict or SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated)
        {
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            // Không đưa SQL exception hoặc thông tin hệ thống ra client.
            _logger.LogError(ex, "MasterCode operation failed.");
            return Failure<MasterCodeDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(string maKey)
    {
        if (!ValidKey(maKey))
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<bool> transactionResult2;
            try
            {
                transactionResult2 = await _data.DeleteAsync(maKey, _uow) == 0 ? Failure<bool>(ErrorMessagesCode.MasterCodeErrors.NotFound) : Success(true);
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
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeDuplicate or SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<bool>(ErrorMessagesCode.MasterCodeErrors.Duplicate);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.MasterCodeReferenceConflict or SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<bool>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated)
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            // Không đưa SQL exception hoặc thông tin hệ thống ra client.
            _logger.LogError(ex, "MasterCode operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }

    [GeneratedRegex(@"\A[A-Z0-9]{2}[0-9]{3}\z")]
    private static partial Regex MyRegex();
}
