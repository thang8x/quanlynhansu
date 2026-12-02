using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Text.RegularExpressions;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVien;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NhanVien;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.NhanVien;

public partial class NhanVienServices(INhanVienData data, IUnitOfWorks uow, IHttpContextAccessor httpContext, ILogger<NhanVienServices> logger) : INhanVienServices
{
    private readonly INhanVienData _data = data;
    private readonly IUnitOfWorks _uow = uow;
    private readonly IHttpContextAccessor _httpContext = httpContext;
    private readonly ILogger<NhanVienServices> _logger = logger;
    private static bool ValidCode(string code)
    {
        return !string.IsNullOrEmpty(code) && MyRegex().IsMatch(code);
    }

    // GraphQL does not run MVC validation; validate DataAnnotations here.
    private static bool ValidInput(NhanVienCreateInput? input, out string errorMessage)
    {
        if (input == null)
        {
            errorMessage = ErrorMessagesCode.Common.InvalidInput + ": Input: Dữ liệu nhân viên không được để trống.";
            return false;
        }

        var results = new List<ValidationResult>();
        ServiceValidation.TryAnnotations(input, results);
        void AddError(string field, string message)
        {
            // Keep one explanation when an annotation already rejected this field.
            foreach (var result in results)
            {
                if (result.MemberNames.Contains(field))
                    return;
            }

            results.Add(new ValidationResult(message, new[] { field }));
        }

        if (input.NgaySinh == default)
        {
            AddError(nameof(input.NgaySinh), "Ngày sinh không được để trống hoặc bằng giá trị mặc định.");
        }

        if (input.NgayCap == default)
        {
            AddError(nameof(input.NgayCap), "Ngày cấp CCCD không được để trống hoặc bằng giá trị mặc định.");
        }

        if (input.NgayTuyenDung == default)
        {
            AddError(nameof(input.NgayTuyenDung), "Ngày tuyển dụng không được để trống hoặc bằng giá trị mặc định.");
        }

        if (input is NhanVienUpdateInput update && !ValidCode(update.MaNhanVien))
        {
            AddError(nameof(update.MaNhanVien), "Mã nhân viên phải gồm đúng 6 chữ số.");
        }

        AddRelatedErrors(input, results);

        var messages = new List<string>();
        var uniqueMessages = new HashSet<string>();
        foreach (var result in results)
        {
            var message = $"{string.Join(", ", result.MemberNames.DefaultIfEmpty("Input"))}: {result.ErrorMessage}";
            if (uniqueMessages.Add(message))
                messages.Add(message);
        }

        errorMessage = results.Count == 0 ? string.Empty : ErrorMessagesCode.Common.InvalidInput + ": " + string.Join("; ", messages);
        return results.Count == 0;
    }

    private static void AddRelatedErrors(NhanVienCreateInput input, List<ValidationResult> results)
    {
        AddItemErrors(input.QuanHe, nameof(input.QuanHe), results);
        AddItemErrors(input.QuaTrinhDaoTao, nameof(input.QuaTrinhDaoTao), results);
        AddItemErrors(input.KinhNghiem, nameof(input.KinhNghiem), results);

        if (input.KinhNghiem == null)
            return;

        for (int i = 0; i < input.KinhNghiem.Count; i++)
        {
            NhanVienKinhNghiemInput? item = input.KinhNghiem[i];
            if (item?.ThangNamBatDau == null || item.ThangNamKetThuc == null)
                continue;

            if (DateTime.TryParseExact(item.ThangNamBatDau, "MM/yyyy", CultureInfo.InvariantCulture,
                    DateTimeStyles.None, out DateTime start)
                && DateTime.TryParseExact(item.ThangNamKetThuc, "MM/yyyy", CultureInfo.InvariantCulture,
                    DateTimeStyles.None, out DateTime end)
                && end < start)
            {
                results.Add(new ValidationResult(
                    $"KinhNghiem[{i}].ThangNamKetThuc không được trước ThangNamBatDau.",
                    new[] { nameof(input.KinhNghiem) }));
            }
        }
    }

    private static void AddItemErrors<T>(IReadOnlyList<T>? items, string field, List<ValidationResult> results)
        where T : class
    {
        if (items == null)
            return;

        for (int i = 0; i < items.Count; i++)
        {
            T? item = items[i];
            if (item == null)
            {
                results.Add(new ValidationResult($"{field}[{i}] không được để trống.", new[] { field }));
                continue;
            }

            List<ValidationResult> itemResults = new();
            ServiceValidation.TryAnnotations(item, itemResults);
            foreach (ValidationResult itemResult in itemResults)
            {
                results.Add(new ValidationResult(
                    $"{field}[{i}].{string.Join(", ", itemResult.MemberNames)}: {itemResult.ErrorMessage}",
                    new[] { field }));
            }
        }
    }

    // Account JWT subject contains UserName; audit values never come from input.
    public Task<ActionResults<NhanVienPayload>> CreateAsync(NhanVienCreateInput input)
    {
        return SaveAsync(input, false);
    }

    public Task<ActionResults<NhanVienPayload>> CreateFromRecruitmentAsync(NhanVienTuTuyenDungInput input)
    {
        if (!ServiceValidation.Annotations(input))
        {
            return Task.FromResult(Failure<NhanVienPayload>(ErrorMessagesCode.Common.InvalidInput));
        }

        return SaveAsync(input.ThongTinNhanVien, false, input);
    }

    public Task<ActionResults<NhanVienPayload>> UpdateAsync(NhanVienUpdateInput input)
    {
        return SaveAsync(input, true);
    }

    private async Task<ActionResults<NhanVienPayload>> SaveAsync(NhanVienCreateInput input, bool update, NhanVienTuTuyenDungInput? recruitment = null)
    {
        if (recruitment == null && !ValidInput(input, out var errorMessage))
        {
            return Failure<NhanVienPayload>(errorMessage);
        }

        var user = _httpContext.CurrentUserName();
        if (user == null)
        {
            return Failure<NhanVienPayload>(ErrorMessagesCode.Common.InvalidInput + ": Current user is missing or invalid.");
        }
        if (HasRelatedInput(input) && user.Length > 20)
        {
            return Failure<NhanVienPayload>(ErrorMessagesCode.Common.InvalidCurrentUser);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            bool rollbackStarted = false;
            try
            {
                HrmsApi.Dto.TuyenDung.TuyenDungDto? source = null;
                if (recruitment != null)
                {
                    source = await _data.GetRecruitmentAsync(recruitment.TuyenDungId, _uow);
                    if (source == null)
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.TiepNhan.NotFound);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }

                    if (source.TrangThai.Trim() != "5")
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.TiepNhan.InvalidStatus);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }

                    var reservedCode = source.MaNhanVien?.Trim();
                    if (reservedCode == null || !ValidCode(reservedCode))
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.TiepNhan.EmployeeCodeRequired);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }

                    if (await _data.ExistsAsync(reservedCode, _uow))
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.NhanVien.AlreadyCreated);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }

                    if (string.IsNullOrWhiteSpace(source.MaBoPhanDuKien) || source.MaBoPhanDuKien.Trim().Length > 2 || string.IsNullOrWhiteSpace(source.MaChucVuDuKien) || source.MaChucVuDuKien.Trim().Length > 4)
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.Common.InvalidMasterCode);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }

                    input.MaNhanVien = reservedCode;
                    input.Ho = source.Ho;
                    input.TenDem = source.TenDem;
                    input.Ten = source.Ten;
                    input.GioiTinh = source.GioiTinh;
                    input.NgaySinh = source.NgaySinh ?? input.NgaySinh;
                    input.CCCD = string.IsNullOrWhiteSpace(source.SoCCCD) ? input.CCCD : source.SoCCCD.Trim();
                    input.NgayCap = source.NgayCap ?? input.NgayCap;
                    input.NoiCap = string.IsNullOrWhiteSpace(source.NoiCap) ? input.NoiCap : source.NoiCap.Trim();
                    input.Email = source.Email;
                    input.SoDienThoai = source.SoDienThoai;
                    input.NgayTuyenDung = source.NgayBatDauLamViec ?? input.NgayTuyenDung;
                    input.NgayNghiViec = null;
                    if (!ValidInput(input, out var recruitmentError))
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(recruitmentError);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }
                }

                if (await _data.ValidateMasterCodeAsync(input, _uow) != 0)
                {
                    ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.Common.InvalidMasterCode);
                    rollbackStarted = true;
                    await _uow.RollbackAsync();
                    return failureResult;
                }

                string code;
                if (update)
                {
                    var updateInput = (NhanVienUpdateInput)input;
                    code = updateInput.MaNhanVien;
                    if (await _data.UpdateAsync(updateInput, user, _uow) == 0)
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.NhanVien.NotFound);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }
                }
                else
                {
                    // Generate and insert under the same transaction and locks.
                    //code = await _data.GenerateCodeAsync(_uow)
                    //    ?? throw new InvalidOperationException("Employee code was not generated.");
                    if (await _data.InsertAsync(input.MaNhanVien, input, user, _uow) != input.MaNhanVien)
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(ErrorMessagesCode.NhanVien.CreateFailed);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }
                }

                if (source != null)
                {
                    var jobError = await _data.InsertJobAsync(input.MaNhanVien, source.MaBoPhanDuKien.Trim(), source.MaChucVuDuKien.Trim(), input.NgayTuyenDung, recruitment!.MaNhanVienQuanLy, user, _uow);
                    if (jobError != null)
                    {
                        ActionResults<NhanVienPayload> failureResult = Failure<NhanVienPayload>(jobError);
                        rollbackStarted = true;
                        await _uow.RollbackAsync();
                        return failureResult;
                    }
                }

                if (HasRelatedInput(input))
                {
                    await _data.SaveRelatedAsync(input.MaNhanVien, input, user, _uow);
                }

                ActionResults<NhanVienPayload> successResult = Success(new NhanVienPayload { MaNhanVien = input.MaNhanVien });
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
        catch (SqlException ex) when (ex.Number == 50001)
        {
            return Failure<NhanVienPayload>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NhanVien operation failed.");
            return Failure<NhanVienPayload>(ErrorMessagesCode.Common.InternalError);
        }
    }

    private static bool HasRelatedInput(NhanVienCreateInput input) =>
        input.QuanHe != null || input.QuaTrinhDaoTao != null || input.KinhNghiem != null;

    public async Task<ActionResults<bool>> DeleteAsync(string maNhanVien)
    {
        if (!ValidCode(maNhanVien))
        {
            return Failure<bool>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            await _uow.BeginTransactionAsync();
            bool rollbackStarted = false;
            try
            {
                var affected = await _data.DeleteAsync(maNhanVien, _uow);
                if (affected == 0)
                {
                    ActionResults<bool> failureResult = Failure<bool>(ErrorMessagesCode.NhanVien.NotFound);
                    rollbackStarted = true;
                    await _uow.RollbackAsync();
                    return failureResult;
                }

                await _data.DeleteAllRelatedAsync(maNhanVien, _uow);
                ActionResults<bool> successResult = Success(true);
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
        catch (SqlException ex) when ((ex.Number == SqlErrorNumbers.ReferenceConstraint || ex.Number == SqlErrorNumbers.EmployeeReferenceConflict))
        {
            _logger.LogWarning(ex, "NhanVien delete conflicts with related records.");
            return Failure<bool>(ErrorMessagesCode.Common.DeleteConflict);
        }
        catch (SqlException ex) when (ex.Number == 50001)
        {
            return Failure<bool>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NhanVien operation failed.");
            return Failure<bool>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<List<NhanVienDto>>> GetListAsync(string? keyword, string? maBoPhan = null)
    {
        var department = string.IsNullOrWhiteSpace(maBoPhan) ? null : maBoPhan.Trim();
        if (department != null && !ServiceValidation.ValidCode(department, 2))
            return Failure<List<NhanVienDto>>(ErrorMessagesCode.Common.InvalidInput);
        try
        {
            return Success(await _data.GetListAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim(), department));
        }
        catch (SqlException ex) when (ex.Number == 50001)
        {
            return Failure<List<NhanVienDto>>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NhanVien operation failed.");
            return Failure<List<NhanVienDto>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<NhanVienDto>> GetDetailAsync(string maNhanVien)
    {
        if (!ValidCode(maNhanVien))
        {
            return Failure<NhanVienDto>(ErrorMessagesCode.Common.InvalidInput);
        }

        try
        {
            NhanVienDto? employee = await _data.GetDetailAsync(maNhanVien);
            return employee == null ? Failure<NhanVienDto>(ErrorMessagesCode.NhanVien.NotFound) : Success(employee);
        }
        catch (SqlException ex) when (ex.Number == 50001)
        {
            return Failure<NhanVienDto>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NhanVien operation failed.");
            return Failure<NhanVienDto>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public async Task<ActionResults<List<NhanVienQuanHeDto>>> GetQuanHeAsync(string maNhanVien)
    {
        return await GetRelatedAsync(maNhanVien, _data.GetQuanHeAsync);
    }

    public async Task<ActionResults<List<NhanVienQuaTrinhDaoTaoDto>>> GetQuaTrinhDaoTaoAsync(string maNhanVien)
    {
        return await GetRelatedAsync(maNhanVien, _data.GetQuaTrinhDaoTaoAsync);
    }

    public async Task<ActionResults<List<NhanVienKinhNghiemDto>>> GetKinhNghiemAsync(string maNhanVien)
    {
        return await GetRelatedAsync(maNhanVien, _data.GetKinhNghiemAsync);
    }

    private async Task<ActionResults<List<T>>> GetRelatedAsync<T>(
        string maNhanVien, Func<string, Task<List<T>>> query)
    {
        if (!ValidCode(maNhanVien))
            return Failure<List<T>>(ErrorMessagesCode.Common.InvalidInput);

        try
        {
            if (await _data.GetDetailAsync(maNhanVien) == null)
                return Failure<List<T>>(ErrorMessagesCode.NhanVien.NotFound);
            return Success(await query(maNhanVien));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NhanVien related-data query failed.");
            return Failure<List<T>>(ErrorMessagesCode.Common.InternalError);
        }
    }

    // Preview does not reserve a code; create always generates it again.
    public async Task<ActionResults<string>> GenerateCodeAsync()
    {
        try
        {
            return Success(await _data.GenerateCodeAsync() ?? throw new InvalidOperationException("Employee code was not generated."));
        }
        catch (SqlException ex) when (ex.Number == 50001)
        {
            return Failure<string>(ErrorMessagesCode.NhanVien.CodeExhausted);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "NhanVien operation failed.");
            return Failure<string>(ErrorMessagesCode.Common.InternalError);
        }
    }

    [GeneratedRegex(@"\A[0-9]{6}\z")]
    private static partial Regex MyRegex();
}
