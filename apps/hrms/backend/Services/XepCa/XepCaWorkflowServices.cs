using HrmsApi.Common;
using static HrmsApi.Common.ServiceValidation;
using System.Security.Claims;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    private ClaimsPrincipal Principal
    {
        get
        {
            return context.HttpContext?.User ?? new ClaimsPrincipal();
        }
    }

    private static bool IdentifierCharacters(string value)
    {
        foreach (char character in value)
        {
            if (!char.IsAsciiLetterOrDigit(character) && character != '_' && character != '-')
                return false;
        }

        return true;
    }

    private static bool AsciiCharacters(string value)
    {
        foreach (char character in value)
        {
            if (character > 127)
                return false;
        }

        return true;
    }

    private string Employee()
    {
        var value = Principal.FindFirstValue("maNhanVien")?.Trim();
        Require(!string.IsNullOrWhiteSpace(value) && value.Length <= 6, ErrorMessagesCode.XepCa.Forbidden);
        return value!;
    }

    private static string? Clean(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }

    private static string? DepartmentFilter(string? requested)
    {
        requested = Clean(requested);
        Require(requested == null || requested.Length <= 2, ErrorMessagesCode.XepCa.InvalidInput);
        return requested;
    }

    private static void ValidateFilters(string? department, string? employee)
    {
        Require((Clean(department)?.Length ?? 0) <= 2 && (Clean(employee)?.Length ?? 0) <= 6, ErrorMessagesCode.XepCa.InvalidInput);
    }

    private static void ValidateRange(DateTime from, DateTime to)
    {
        Require(from.Date != default && to.Date > from.Date, ErrorMessagesCode.XepCa.InvalidDateRange);
    }

    private static void SqlResult(string? error)
    {
        Require(error == null, error ?? ErrorMessagesCode.XepCa.InternalError);
    }

    public async Task<ActionResults<List<LichLamViecMauDto>>> GetLichLamViecMauAsync(string? code, string? department, bool? active)
    {
        try
        {
            Require((Clean(code)?.Length ?? 0) <= 20, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            return new()
            {
                Data = await data.GetTemplatesAsync(Clean(code), DepartmentFilter(department), active)
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<CaLamViecDto>> SaveCaLamViecAsync(CaLamViecInput input, bool create)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
            input.MaCa = input.MaCa.Trim();
            input.TenCa = input.TenCa.Trim();
            input.KyHieuCa = Clean(input.KyHieuCa);
            input.MaBoPhan = Clean(input.MaBoPhan);
            Require(input.MaCa.Length > 0 && IdentifierCharacters(input.MaCa) && input.TenCa.Length > 0 && input.LoaiHinhLamViec is "1" or "C" && input.LoaiCa is "A" or "D" or "M" or "N" or "O" or "P" && (input.SoGioLam is null or >= 0 and <= 999.99m) && (input.SoPhutNghi is null or >= 0), ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            await uow.BeginTransactionAsync();
            CaLamViecDto transactionResult1;
            try
            {
                SqlResult(await data.SaveCaLamViecAsync(input, create, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow));
                List<CaLamViecDto> shifts = await data.GetCaLamViecAsync(input.MaBoPhan, null, null, input.MaCa);
                Require(shifts.Count == 1, ErrorMessagesCode.XepCa.ShiftNotFound);
                transactionResult1 = shifts[0];
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult1
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<bool?>> DeleteCaLamViecAsync(string maCa)
    {
        try
        {
            maCa = maCa?.Trim() ?? string.Empty;
            Require(maCa.Length is > 0 and <= 5, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            await uow.BeginTransactionAsync();
            bool transactionResult2;
            try
            {
                SqlResult(await data.DeleteCaLamViecAsync(maCa, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow));
                transactionResult2 = true;
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult2
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<List<LichLamViecMauDto>>> SaveLichLamViecMauAsync(LichLamViecMauInput input, bool create)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
            input.MaMau = input.MaMau.Trim();
            input.TenMau = input.TenMau.Trim();
            input.MaBoPhan = Clean(input.MaBoPhan);
            Require(input.MaMau.Length > 0
                && IdentifierCharacters(input.MaMau)
                && input.TenMau.Length > 0
                && input.NgayTrongTuan is { Count: > 0 and <= 7 }, ErrorMessagesCode.XepCa.InvalidInput);
            var days = new HashSet<int>();
            foreach (NgayLichLamViecMauInput day in input.NgayTrongTuan)
            {
                Require(Annotations(day), ErrorMessagesCode.XepCa.InvalidInput);
                day.MaCa = day.MaCa.Trim();
                Require(day.MaCa.Length > 0 && AsciiCharacters(day.MaCa) && days.Add(day.ThuTrongTuan), ErrorMessagesCode.XepCa.InvalidInput);
            }

            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            await uow.BeginTransactionAsync();
            List<LichLamViecMauDto> transactionResult3;
            try
            {
                SqlResult(await data.SaveTemplateAsync(input, create, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow));
                transactionResult3 = await data.GetTemplatesAsync(input.MaMau, input.MaBoPhan, null, uow);
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult3
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<bool?>> DeleteLichLamViecMauAsync(string code)
    {
        try
        {
            code = code?.Trim() ?? string.Empty;
            Require(code.Length is > 0 and <= 20, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            await uow.BeginTransactionAsync();
            bool transactionResult4;
            try
            {
                SqlResult(await data.DeleteTemplateAsync(code, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow));
                transactionResult4 = true;
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult4
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<bool?>> ChangeScheduleStatusAsync(long id, DateTime date, bool confirm)
    {
        try
        {
            Require(id > 0 && date != default, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            await uow.BeginTransactionAsync();
            bool transactionResult5;
            try
            {
                SqlResult(await data.ChangeScheduleStatusAsync(id, date, confirm ? "3" : "5", context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow));
                transactionResult5 = true;
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult5
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<int?>> LockPhanCongCaAsync(LockPhanCongCaInput input)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
            ValidateRange(input.TuNgay, input.DenNgay);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            input.MaBoPhan = DepartmentFilter(input.MaBoPhan);
            input.MaNhanVien = Clean(input.MaNhanVien);
            await uow.BeginTransactionAsync();
            int transactionResult6;
            try
            {
                transactionResult6 = await data.LockSchedulesAsync(input, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow);
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult6
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<int?>> DuyetPhanCongCaTheoTuanAsync(DateOnly ngayBatDauTuan, string? maBoPhan)
    {
        try
        {
            Require(ngayBatDauTuan != default && ngayBatDauTuan <= DateOnly.MaxValue.AddDays(-7), ErrorMessagesCode.XepCa.InvalidWeekStart);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            maBoPhan = DepartmentFilter(maBoPhan);
            await uow.BeginTransactionAsync();
            int updated;
            try
            {
                updated = await data.ApproveWeeklySchedulesAsync(
                    ngayBatDauTuan, maBoPhan, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), uow);
                await uow.CommitAsync();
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

            return new() { Data = updated };
        }
        catch (BusinessException ex)
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    public async Task<ActionResults<List<YeuCauDoiCaDto>>> GetYeuCauDoiCaAsync(DateTime from, DateTime to, string? status)
    {
        try
        {
            ValidateRange(from, to);
            status = Clean(status);
            Require(status == null || status is "1" or "2" or "3" or "4", ErrorMessagesCode.XepCa.InvalidStatus);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            return new()
            {
                Data = await data.GetSwapRequestsAsync(from, to, status)
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }

    public async Task<ActionResults<bool?>> ChangeSwapStatusAsync(long id, DateTime date, bool reject)
    {
        try
        {
            Require(id > 0 && date != default, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var employee = Employee();
            await uow.BeginTransactionAsync();
            bool transactionResult7;
            try
            {
                SqlResult(await data.ChangeSwapStatusAsync(id, date, reject ? "3" : "4", context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), employee, uow));
                transactionResult7 = true;
                await uow.CommitAsync();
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

            return new()
            {
                Data = transactionResult7
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }
}
