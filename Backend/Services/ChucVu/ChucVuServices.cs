using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.ChucVu;
using HrmsApi.Repositories;
using HrmsApi.Repositories.ChucVu;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.ChucVu;

public class ChucVuServices(IChucVuData data, IUnitOfWorks uow, ILogger<ChucVuServices> logger) : IChucVuServices
{
    private readonly IChucVuData _data = data;
    private readonly IUnitOfWorks _uow = uow;
    private readonly ILogger<ChucVuServices> _logger = logger;
    // Printable ASCII avoids lossy conversion when writing SQL char codes.
    private static bool ValidDecimal(decimal? value)
    {
        return value == null || (value >= -9999999999.99m && value <= 9999999999.99m && decimal.Round(value.Value, 2) == value.Value);
    }

    public async Task<ActionResults<List<ChucVuDto>>> GetListAsync(string? keyword, string? maBoPhan = null)
    {
        var department = string.IsNullOrWhiteSpace(maBoPhan) ? null : maBoPhan.Trim();
        if (department != null && !ValidCode(department, 2))
        {
            return Failure<List<ChucVuDto>>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            return Success(await _data.GetListAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim(), department));
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<List<ChucVuDto>>(ErrorMessagesCode.ChucVu.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<List<ChucVuDto>>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<List<ChucVuDto>>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<List<ChucVuDto>>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "ChucVu operation failed.");
            return Failure<List<ChucVuDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<ChucVuDto>> GetDetailAsync(string maChucVu)
    {
        var key = maChucVu?.Trim();
        if (!ValidCode(key, 4))
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            ChucVuDto? item = await _data.GetDetailAsync(key!);
            return item == null ? Failure<ChucVuDto>(ErrorMessagesCode.ChucVu.NotFound) : Success(item);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.ChucVu.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "ChucVu operation failed.");
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<ChucVuDto>> CreateAsync(ChucVuInput input)
    {
        return SaveAsync(input, false);
    }

    public Task<ActionResults<ChucVuDto>> UpdateAsync(ChucVuInput input)
    {
        return SaveAsync(input, true);
    }

    private async Task<ActionResults<ChucVuDto>> SaveAsync(ChucVuInput input, bool update)
    {
        var key = input?.MaChucVu?.Trim();
        var department = string.IsNullOrWhiteSpace(input?.MaBoPhan) ? null : input.MaBoPhan.Trim();
        if (input == null || !ValidCode(key, 4) || (department != null
            && !ValidCode(department, 2)) || string.IsNullOrWhiteSpace(input.TenChucVu) || input.TenChucVu.Trim().Length > 50 || !ValidDecimal(input.PhuCapChucVu) || !ValidDecimal(input.LuongCoBan) || !ValidDecimal(input.HeSoLuong))
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        var normalized = new ChucVuInput
        {
            MaChucVu = key,
            MaBoPhan = department,
            TenChucVu = input.TenChucVu.Trim(),
            PhuCapChucVu = input.PhuCapChucVu,
            LuongCoBan = input.LuongCoBan,
            HeSoLuong = input.HeSoLuong,
        };
        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<ChucVuDto> transactionResult1;
            try
            {
                var count = update ? await _data.UpdateAsync(normalized, _uow) : await _data.InsertAsync(normalized, _uow);
                transactionResult1 = count == 0 ? Failure<ChucVuDto>(ErrorMessagesCode.ChucVu.NotFound) : Success(new ChucVuDto { MaChucVu = normalized.MaChucVu, MaBoPhan = normalized.MaBoPhan, TenChucVu = normalized.TenChucVu, PhuCapChucVu = normalized.PhuCapChucVu, LuongCoBan = normalized.LuongCoBan, HeSoLuong = normalized.HeSoLuong });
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
            return Failure<ChucVuDto>(ErrorMessagesCode.ChucVu.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.MasterCodeReferenceConflict)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.ReferenceConflict);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or 8115)
        {
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "ChucVu operation failed.");
            return Failure<ChucVuDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(string maChucVu)
    {
        var key = maChucVu?.Trim();
        if (!ValidCode(key, 4))
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<bool> transactionResult2;
            try
            {
                transactionResult2 = await _data.DeleteAsync(key!, _uow) == 0 ? Failure<bool>(ErrorMessagesCode.ChucVu.NotFound) : Success(true);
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
            return Failure<bool>(ErrorMessagesCode.ChucVu.Duplicate);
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
            _logger.LogError(ex, "ChucVu operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }
}
