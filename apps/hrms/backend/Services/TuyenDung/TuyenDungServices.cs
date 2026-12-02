using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Repositories;
using HrmsApi.Repositories.TuyenDung;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.TuyenDung;

public class TuyenDungServices(ITuyenDungData data, IUnitOfWorks uow, IHttpContextAccessor httpContext, ILogger<TuyenDungServices> logger) : ITuyenDungServices
{
    private readonly ITuyenDungData _data = data;
    private readonly IUnitOfWorks _uow = uow;
    private readonly IHttpContextAccessor _httpContext = httpContext;
    private readonly ILogger<TuyenDungServices> _logger = logger;
    private static bool ValidInput(object? input, out string message)
    {
        if (input == null)
        {
            message = JsonSerializer.Serialize(new[] { new { Field = string.Empty, Code = ErrorMessagesCode.TuyenDung.InvalidInput } });
            return false;
        }

        var results = new List<ValidationResult>();
        var isValid = ServiceValidation.TryAnnotations(input, results);
        if (isValid || results.Count == 0)
        {
            message = string.Empty;
            return true;
        }

        var errors = new List<object>();
        foreach (var result in results)
        {
            errors.Add(new { Field = result.MemberNames.FirstOrDefault() ?? string.Empty, Code = result.ErrorMessage });
        }

        message = JsonSerializer.Serialize(errors);
        return false;
    }

    private static TuyenDungCreateInput Normalize(TuyenDungCreateInput input)
    {
        input.SoCCCD = string.IsNullOrWhiteSpace(input.SoCCCD) ? null : input.SoCCCD.Trim();
        input.NoiCap = string.IsNullOrWhiteSpace(input.NoiCap) ? null : input.NoiCap.Trim();
        input.GhiChu = string.IsNullOrWhiteSpace(input.GhiChu) ? null : input.GhiChu.Trim();
        input.Ho = (input.Ho ?? "").Trim();
        input.TenDem = (input.TenDem ?? "").Trim();
        input.Ten = (input.Ten ?? "").Trim();
        input.GioiTinh = (input.GioiTinh ?? "").Trim().ToUpperInvariant();
        input.SoDienThoai = string.IsNullOrWhiteSpace(input.SoDienThoai) ? null : input.SoDienThoai.Trim();
        input.Email = string.IsNullOrWhiteSpace(input.Email) ? null : input.Email.Trim();
        input.MaBoPhanDuKien = (input.MaBoPhanDuKien ?? "").Trim().ToUpperInvariant();
        input.MaChucVuDuKien = (input.MaChucVuDuKien ?? "").Trim().ToUpperInvariant();
        return input;
    }

    public async Task<ActionResults<List<TuyenDungDto>>> GetNhanSuNhanViecAsync(string? keyword)
    {
        try
        {
            return Success(await _data.GetNhanSuNhanViecAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim()));
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<List<TuyenDungDto>>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<List<TuyenDungDto>>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<List<TuyenDungDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<TuyenDungDto>> GetNhanSuNhanViecDetailAsync(long id)
    {
        if (id <= 0)
        {
            return Failure<TuyenDungDto>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }

        try
        {
            TuyenDungDto? result = await _data.GetNhanSuNhanViecDetailAsync(id);
            return result == null ? Failure<TuyenDungDto>(ErrorMessagesCode.TuyenDung.NotReady) : Success(result);
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<TuyenDungDto>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<TuyenDungDto>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<TuyenDungDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<List<TuyenDungDto>>> GetListAsync(string? keyword)
    {
        try
        {
            return Success(await _data.GetListAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim()));
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<List<TuyenDungDto>>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<List<TuyenDungDto>>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<List<TuyenDungDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<TuyenDungDto>> GetDetailAsync(long id)
    {
        if (id <= 0)
        {
            return Failure<TuyenDungDto>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }

        try
        {
            TuyenDungDto? result = await _data.GetDetailAsync(id);
            return result == null ? Failure<TuyenDungDto>(ErrorMessagesCode.TuyenDung.NotFound) : Success(result);
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<TuyenDungDto>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<TuyenDungDto>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<TuyenDungDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<long>> CreateAsync(TuyenDungCreateInput input)
    {
        return SaveAsync(input, false);
    }

    public Task<ActionResults<long>> UpdateAsync(TuyenDungUpdateInput input)
    {
        return SaveAsync(input, true);
    }

    private async Task<ActionResults<long>> SaveAsync(TuyenDungCreateInput input, bool update)
    {
        if (input != null)
        {
            Normalize(input);
        }

        if (!ValidInput(input, out var error))
        {
            return Failure<long>(error);
        }

        TuyenDungCreateInput validInput = input!;
        var user = _httpContext.CurrentUserName();
        if (user == null)
        {
            return Failure<long>(ErrorMessagesCode.TuyenDung.InvalidUser);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            bool rollbackStarted = false;
            try
            {
                if (await _data.ValidateDanhMucAsync(validInput, _uow) != 0)
                {
                    ActionResults<long> failureResult = Failure<long>(ErrorMessagesCode.TuyenDung.InvalidCategory);
                    rollbackStarted = true;
                    await _uow.RollbackAsync();
                    return failureResult;
                }

                if (update)
                {
                    var updateInput = (TuyenDungUpdateInput)validInput;
                    {
                        ActionResults<long> operationResult = await _data.UpdateAsync(updateInput, user, _uow) == 0 ? Failure<long>(ErrorMessagesCode.TuyenDung.NotFoundOrLocked) : Success(updateInput.Id);
                        if (operationResult.IsResults)
                        {
                            await _uow.CommitAsync();
                        }
                        else
                        {
                            rollbackStarted = true;
                            await _uow.RollbackAsync();
                        }

                        return operationResult;
                    }
                }

                ActionResults<long> successResult = Success(await _data.InsertAsync(validInput, user, _uow));
                await _uow.CommitAsync();
                return successResult;
            }
            catch
            {
                if (!rollbackStarted)
                {
                    try
                    {
                        await _uow.RollbackAsync();
                    }
                    catch
                    {
                        // Preserve the original operation/commit exception.
                    }
                }

                throw;
            }
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<long>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<long>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<long>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<bool>> DeleteAsync(long id)
    {
        if (id <= 0)
        {
            return Failure<bool>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<bool> transactionResult2;
            try
            {
                transactionResult2 = await _data.DeleteAsync(id, _uow) == 0 ? Failure<bool>(ErrorMessagesCode.TuyenDung.DeleteNotAllowed) : Success(true);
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
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<bool>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<bool>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<long>> UpdateStatusAsync(UpdateTuyenDungStatusInput input)
    {
        if (!ValidInput(input, out var error) || input.TrangThai is TuyenDungStatus.DaNhanViec or TuyenDungStatus.DaTaoHoSoNhanVien)
        {
            return Failure<long>(string.IsNullOrEmpty(error) ? ErrorMessagesCode.TuyenDung.InvalidStatus : error);
        }

        var user = _httpContext.CurrentUserName();
        if (user == null)
        {
            return Failure<long>(ErrorMessagesCode.TuyenDung.InvalidUser);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            bool rollbackStarted = false;
            try
            {
                var dbStatus = await _data.GetStatusAsync(input.Id, _uow);
                if (dbStatus == null)
                {
                    ActionResults<long> failureResult = Failure<long>(ErrorMessagesCode.TuyenDung.NotFound);
                    rollbackStarted = true;
                    await _uow.RollbackAsync();
                    return failureResult;
                }

                TuyenDungStatus current = TuyenDungStatusMap.FromDb(dbStatus);
                if (!CanChangeStatus(current, input.TrangThai))
                {
                    ActionResults<long> failureResult = Failure<long>(ErrorMessagesCode.TuyenDung.InvalidStatus);
                    rollbackStarted = true;
                    await _uow.RollbackAsync();
                    return failureResult;
                }

                var affected = await _data.UpdateStatusAsync(input.Id, dbStatus, input.TrangThai.ToDb(), input.TrangThai == TuyenDungStatus.TiepNhan, user, _uow);
                {
                    ActionResults<long> operationResult = affected == 0 ? Failure<long>(ErrorMessagesCode.TuyenDung.Conflict) : Success(input.Id);
                    if (operationResult.IsResults)
                    {
                        await _uow.CommitAsync();
                    }
                    else
                    {
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                    }

                    return operationResult;
                }
            }
            catch
            {
                if (!rollbackStarted)
                {
                    try
                    {
                        await _uow.RollbackAsync();
                    }
                    catch
                    {
                        // Preserve the original operation/commit exception.
                    }
                }

                throw;
            }
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<long>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<long>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<long>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<long>> ConfirmNhanViecAsync(ConfirmNhanViecInput input)
    {
        if (!ValidInput(input, out var error) || input.NgayBatDauLamViec == default)
        {
            return Failure<long>(string.IsNullOrEmpty(error) ? ErrorMessagesCode.TuyenDung.InvalidInput : error);
        }

        var user = _httpContext.CurrentUserName();
        if (user == null)
        {
            return Failure<long>(ErrorMessagesCode.TuyenDung.InvalidUser);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            ActionResults<long> transactionResult4;
            try
            {
                transactionResult4 = await _data.ConfirmNhanViecAsync(input.Id, input.NgayBatDauLamViec, user, _uow) == 0 ? Failure<long>(ErrorMessagesCode.TuyenDung.NotReady) : Success(input.Id);
                if (transactionResult4.IsResults)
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

            if (!transactionResult4.IsResults)
            {
                await _uow.RollbackAsync();
            }

            return transactionResult4;
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<long>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<long>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<long>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<NhanVienSourceDetail>> GetForNhanVienAsync(long id)
    {
        if (id <= 0)
        {
            return Failure<NhanVienSourceDetail>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }

        try
        {
            NhanVienSourceDetail? result = await _data.GetForNhanVienAsync(id);
            return result == null ? Failure<NhanVienSourceDetail>(ErrorMessagesCode.TuyenDung.NotReady) : Success(result);
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<NhanVienSourceDetail>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<NhanVienSourceDetail>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<NhanVienSourceDetail>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<HopDongSourceDetail>> GetForHopDongAsync(long id)
    {
        if (id <= 0)
        {
            return Failure<HopDongSourceDetail>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }

        try
        {
            HopDongSourceDetail? result = await _data.GetForHopDongAsync(id);
            return result == null ? Failure<HopDongSourceDetail>(ErrorMessagesCode.TuyenDung.NotReady) : Success(result);
        }
        catch (SqlException ex) when (ex.Number == 50001 && ex.Message.Contains(ErrorMessagesCode.NhanVien.CodeExhausted))
        {
            return Failure<HopDongSourceDetail>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.StringTruncated or SqlErrorNumbers.LegacyStringTruncated or SqlErrorNumbers.ReferenceConstraint)
        {
            _logger.LogWarning(ex, "TuyenDung rejected invalid database input.");
            return Failure<HopDongSourceDetail>(ErrorMessagesCode.TuyenDung.InvalidInput);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "TuyenDung operation failed.");
            return Failure<HopDongSourceDetail>(ErrorMessagesCode.Common.InternalError);
        }
    }

    private static bool CanChangeStatus(TuyenDungStatus current, TuyenDungStatus next)
    {
        return (current, next) switch
        {
            (TuyenDungStatus.TuyenDung, TuyenDungStatus.TiepNhan) => true,
            (TuyenDungStatus.TuyenDung, TuyenDungStatus.KhongTuyen) => true,
            (TuyenDungStatus.TuyenDung, TuyenDungStatus.KhongNhanViec) => true,
            (TuyenDungStatus.TiepNhan, TuyenDungStatus.KhongNhanViec) => true,
            _ => false
        };
    }
}
