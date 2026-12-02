using HrmsApi.Common;
using static HrmsApi.Common.ServiceValidation;
using System.Globalization;
using System.Security.Claims;
using HrmsApi.Constants;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Dto.NhanVien;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Repositories;
using HrmsApi.Repositories.HopDongLaoDong;
using HrmsApi.Repositories.NhanVien;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.HopDongLaoDong;

public class HopDongLaoDongServices(IHopDongLaoDongData data, INhanVienData employees, IUnitOfWorks uow, IHttpContextAccessor context, IConfiguration config, ILogger<HopDongLaoDongServices> logger) : IHopDongLaoDongServices
{
    private string ActiveStatus
    {
        get
        {
            var value = config["HopDong:ActiveEmployeeStatus"];
            Require(!string.IsNullOrWhiteSpace(value) && value.Length == 1, ErrorMessagesCode.HopDongLaoDong.ConfigurationRequired);
            return value!;
        }
    }

    private static bool Money(decimal? value, decimal max = 9999999999999999.99m)
    {
        return value == null || (value >= 0 && value <= max && decimal.Round(value.Value, 2) == value);
    }

    private static void Validate(HopDongFields input)
    {
        Require(Annotations(input), ErrorMessagesCode.Common.InvalidInput);
        Require(input.NgayKyHopDong != default
            && input.NgayBatDau != default
            && input.NgayBatDau.Date >= input.NgayKyHopDong.Date
            && (!input.NgayKetThuc.HasValue || input.NgayKetThuc.Value.Date >= input.NgayBatDau.Date), ErrorMessagesCode.HopDongLaoDong.InvalidDate);
        foreach (var amount in new decimal?[]
        {
            input.LuongCoBan, input.MucDongBHXH, input.LuongPhuCap, input.TongThuNhap, input.LuongThuViec
        })
        {
            Require(Money(amount), ErrorMessagesCode.HopDongLaoDong.InvalidSalary);
        }
        var codes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (CreateHopDongPhuCapInput allowance in input.PhuCaps ?? [])
        {
            Require(Annotations(allowance), ErrorMessagesCode.Common.InvalidInput);
            allowance.MaPhuCap = allowance.MaPhuCap.Trim();
            Require(codes.Add(allowance.MaPhuCap)
                && Money(allowance.SoTien)
                && Money(allowance.TyLe, 999.99m), ErrorMessagesCode.HopDongLaoDong.InvalidAllowance);
        }

        input.SoHopDongLaoDong = input.SoHopDongLaoDong.Trim();
        input.MaLoaiHopDong = input.MaLoaiHopDong.Trim();
        input.MaBoPhan = string.IsNullOrWhiteSpace(input.MaBoPhan) ? null : input.MaBoPhan.Trim();
        Require(input.MaBoPhan == null || input.MaBoPhan.Length == 2, ErrorMessagesCode.Common.InvalidInput);
        input.MaChucVu = string.IsNullOrWhiteSpace(input.MaChucVu) ? null : input.MaChucVu.Trim();
    }

    private void ValidateListInput(DanhSachHopDongInput input)
    {
        if (input == null) throw Error(ErrorMessagesCode.Common.InvalidInput);
        input.Keyword = string.IsNullOrWhiteSpace(input.Keyword) ? null : input.Keyword.Trim();
        input.MaNhanVien = string.IsNullOrWhiteSpace(input.MaNhanVien) ? null : input.MaNhanVien.Trim();
        input.MaLoaiHopDong = string.IsNullOrWhiteSpace(input.MaLoaiHopDong) ? null : input.MaLoaiHopDong.Trim();
        input.MaChucVu = string.IsNullOrWhiteSpace(input.MaChucVu) ? null : input.MaChucVu.Trim();
        var maxSize = Math.Clamp(config.GetValue<int?>("HopDong:MaxPageSize") ?? 100, 1, 1000);
        input.MaBoPhan = string.IsNullOrWhiteSpace(input.MaBoPhan) ? null : input.MaBoPhan.Trim();
        input.TrangThaiHopDong = string.IsNullOrWhiteSpace(input.TrangThaiHopDong)
            ? null
            : input.TrangThaiHopDong.Trim().ToUpperInvariant();
        if (input.PageIndex < 1 || input.PageSize < 1 || input.PageSize > maxSize || input.TuNgay > input.DenNgay || input.NgayBatDauTu > input.NgayBatDauDen || input.NgayKetThucTu > input.NgayKetThucDen || (input.MaBoPhan != null
            && input.MaBoPhan.Length != 2)
            || (input.TrangThaiHopDong != null && !new[] {
                HopDongLaoDongConstants.Draft,
                HopDongLaoDongConstants.Pending,
                HopDongLaoDongConstants.Signed,
                HopDongLaoDongConstants.Active,
                HopDongLaoDongConstants.Expired,
                HopDongLaoDongConstants.Inactive
            }.Contains(input.TrangThaiHopDong))
            || (input.SortField != null
            && !new[]
        {
            "ngayKyHopDong",
            "ngayBatDau",
            "ngayKetThuc",
            "soHopDongLaoDong",
            "maNhanVien", "tenNhanVien", "tenBoPhan", "tenChucVu", "soLuongHopDong"
        }.Contains(input.SortField)) || (input.SortDirection != null && !new[]
        {
            "ASC",
            "DESC"
        }.Contains(input.SortDirection.ToUpperInvariant())))
        {
            throw Error(ErrorMessagesCode.Common.InvalidInput);
        }

        input.SortDirection = input.SortDirection?.ToUpperInvariant();
    }

    public Task<HopDongPage> GetListAsync(DanhSachHopDongInput input)
    {
        ValidateListInput(input);
        return data.GetListAsync(input);
    }

    public Task<NhanVienHopDongPage> GetEmployeeListAsync(DanhSachHopDongInput input)
    {
        ValidateListInput(input);
        return data.GetEmployeeListAsync(input);
    }

    public Task<HopDongPage> GetEmployeeContractsAsync(string maNhanVien, int pageIndex, int pageSize)
    {
        var input = new DanhSachHopDongInput { MaNhanVien = maNhanVien, PageIndex = pageIndex, PageSize = pageSize };
        ValidateListInput(input);
        Require(input.MaNhanVien is { Length: > 0 and <= 6 }, ErrorMessagesCode.Common.InvalidInput);
        return data.GetEmployeeContractsAsync(input.MaNhanVien!, pageIndex, pageSize);
    }

    public Task<HopDongStatistics> GetStatisticsAsync() => data.GetStatisticsAsync();


    public async Task<List<HopDongDto>> GetHistoryAsync(string maNhanVien)
    {
        maNhanVien = maNhanVien?.Trim() ?? "";
        if (maNhanVien.Length is 0 or > 6)
        {
            throw Error(ErrorMessagesCode.Common.InvalidInput);
        }

        return await data.GetHistoryAsync(maNhanVien);
    }

    public async Task<string> GenerateContractNumberAsync(string maLoaiHopDong, DateTime ngayKyHopDong)
    {
        var contractType = maLoaiHopDong?.Trim();
        var symbol = HopDongLaoDongConstants.GetSymbol(contractType) ?? throw Error(ErrorMessagesCode.HopDongLaoDong.InvalidContractType);
        if (ngayKyHopDong == default)
        {
            throw Error(ErrorMessagesCode.HopDongLaoDong.InvalidDate);
        }

        CultureInfo culture = global::System.Globalization.CultureInfo.InvariantCulture;
        var prefix = symbol + HopDongLaoDongConstants.NumberSeparator;
        var suffix = HopDongLaoDongConstants.YearSeparator + ngayKyHopDong.Year.ToString(HopDongLaoDongConstants.YearFormat, culture);
        var max = await data.GetMaxContractNumberAsync(contractType!, prefix, suffix);
        if (max >= HopDongLaoDongConstants.MaxSequence)
        {
            throw Error(ErrorMessagesCode.HopDongLaoDong.NumberExhausted);
        }

        return prefix + (max + 1).ToString(HopDongLaoDongConstants.SequenceFormat, culture) + suffix;
    }

    private static GraphQLException Error(string code)
    {
        return new(ErrorBuilder.New().SetMessage(code).SetCode(code).Build());
    }

    public async Task<HopDongDetailDto> GetDetailAsync(string id)
    {
        if (string.IsNullOrWhiteSpace(id) || id.Length > 15)
        {
            throw Error(ErrorMessagesCode.Common.InvalidInput);
        }

        return await data.GetDetailAsync(id) ?? throw Error(ErrorMessagesCode.HopDongLaoDong.NotFound);
    }

    public async Task<HopDongExpiryResult> GetExpiringAsync()
    {
        return new()
        {
            Items = await data.GetExpiringAsync()
        };
    }

    public async Task<HopDongExpiryMutationResponse> ExpireAsync(CancellationToken cancellationToken)
    {
        try
        {
            cancellationToken.ThrowIfCancellationRequested();
            await uow.BeginTransactionAsync();
            try
            {
                var count = await data.ExpireAsync(uow);
                cancellationToken.ThrowIfCancellationRequested();
                await uow.CommitAsync();
                return new()
                {
                    Success = true,
                    UpdatedCount = count
                };
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch { /* Preserve the original operation/commit exception. */ }
                throw;
            }
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Contract expiry operation failed.");
            return new()
            {
                Success = false,
                Message = ErrorMessagesCode.HopDongLaoDong.StatusUpdateFailed,
                UpdatedCount = 0
            };
        }
    }

    private string Failure(Exception ex, string fallback)
    {
        if (ex is BusinessException)
        {
            return ex.Message;
        }

        logger.LogError(ex, "Contract operation failed: {Code}", fallback);
        return fallback;
    }

    // Must run inside the same transaction as InsertAsync so the ID range stays locked.
    private async Task<string> GenerateContractIdAsync(DateTime signingDate)
    {
        CultureInfo culture = global::System.Globalization.CultureInfo.InvariantCulture;
        var year = signingDate.Year.ToString(HopDongLaoDongConstants.YearFormat, culture);
        var current = await data.GetMaxContractIdAsync(year, uow);
        Require(current >= 0 && current < HopDongLaoDongConstants.MaxIdSequence, ErrorMessagesCode.HopDongLaoDong.CodeExhausted);
        return year + (current + 1).ToString(HopDongLaoDongConstants.IdSequenceFormat, culture);
    }

    private async Task<HopDongDto> Insert(HopDongFields input, string employee, string user)
    {
        var generatedId = await GenerateContractIdAsync(input.NgayKyHopDong);
        var error = await data.ValidateAsync(input, employee, ActiveStatus, uow);
        Require(error == null, error ?? ErrorMessagesCode.HopDongLaoDong.CreateFailed);
        string? id;
        try
        {
            id = await data.InsertAsync(generatedId, input, employee, user, uow);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            throw new BusinessException(ErrorMessagesCode.HopDongLaoDong.Duplicate);
        }

        Require(id == generatedId, ErrorMessagesCode.HopDongLaoDong.CreateFailed);
        await InsertAllowancesAsync(id!, input.PhuCaps, user);
        return await data.GetDetailAsync(id!, uow) ?? throw new BusinessException(ErrorMessagesCode.HopDongLaoDong.CreateFailed);
    }

    // Allowances must share the contract transaction so a failed batch rolls back the contract.
    private async Task InsertAllowancesAsync(string contractId, IReadOnlyCollection<CreateHopDongPhuCapInput>? allowances, string user)
    {
        if (allowances == null || allowances.Count == 0)
        {
            return;
        }

        try
        {
            var inserted = await data.InsertAllowancesAsync(contractId, allowances, user, uow);
            Require(inserted == allowances.Count, ErrorMessagesCode.HopDongLaoDong.PhuCapCreateFailed);
        }
        catch (SqlException ex)
        {
            logger.LogError(ex, "Contract allowance batch insert failed for {ContractId} with {AllowanceCount} allowances", contractId, allowances.Count);
            throw new BusinessException(ErrorMessagesCode.HopDongLaoDong.PhuCapCreateFailed);
        }
    }

    private static bool DigitsOnly(string value)
    {
        foreach (char character in value)
        {
            if (character < '0' || character > '9') return false;
        }
        return true;
    }

    public async Task<HopDongMutationResponse> CreateAsync(CreateHopDongInput input)
    {
        try
        {
            Validate(input);
            Require(input.TrangThaiHopDong == HopDongLaoDongConstants.Draft, ErrorMessagesCode.HopDongLaoDong.InvalidStatus);
            var user = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);
            await uow.BeginTransactionAsync();
            HopDongDto contract;
            try
            {
                contract = await Insert(input, input.MaNhanVien.Trim(), user);
                await uow.CommitAsync();
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch { /* Preserve the original operation/commit exception. */ }
                throw;
            }
            return new() { Success = true, Data = contract };
        }
        catch (Exception ex)
        {
            return new()
            {
                Message = Failure(ex, ErrorMessagesCode.HopDongLaoDong.CreateFailed)
            };
        }
    }

    public static bool CanTransition(string current, string next)
    {
        return (current, next) is
            ("DRAFT", "PENDING") or
            ("PENDING", "SIGNED") or
            ("SIGNED", "ACTIVE");
    }

    public async Task<HopDongMutationResponse> UpdateAsync(UpdateHopDongInput input)
    {
        try
        {
            if (input == null || string.IsNullOrWhiteSpace(input.Id))
                throw new BusinessException(ErrorMessagesCode.Common.InvalidInput);

            input.Id = input.Id.Trim();
            Validate(input);
            var user = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);

            await uow.BeginTransactionAsync();
            HopDongDetailDto contract;
            try
            {
                HopDongDetailDto current = await data.GetDetailAsync(input.Id, uow)
                    ?? throw new BusinessException(ErrorMessagesCode.HopDongLaoDong.NotFound);
                Require(current.TrangThaiHopDong.Trim() == HopDongLaoDongConstants.Draft,
                    ErrorMessagesCode.HopDongLaoDong.InvalidStatus);
                Require(await data.UpdateAsync(input, user, uow) == 1,
                    ErrorMessagesCode.HopDongLaoDong.CreateFailed);
                Require(await data.ReplaceAllowancesAsync(input.Id, uow) >= 0,
                    ErrorMessagesCode.HopDongLaoDong.PhuCapCreateFailed);
                await InsertAllowancesAsync(input.Id, input.PhuCaps, user);
                contract = await data.GetDetailAsync(input.Id, uow)
                    ?? throw new BusinessException(ErrorMessagesCode.HopDongLaoDong.CreateFailed);
                await uow.CommitAsync();
            }
            catch
            {
                try { await uow.RollbackAsync(); }
                catch { /* Preserve the original operation/commit exception. */ }
                throw;
            }

            return new() { Success = true, Data = contract };
        }
        catch (Exception ex)
        {
            return new()
            {
                Message = Failure(ex, ErrorMessagesCode.HopDongLaoDong.CreateFailed)
            };
        }
    }

    public async Task<HopDongMutationResponse> ChangeStatusAsync(ChuyenTrangThaiHopDongInput input)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.Common.InvalidInput);
            Require(new[] {
                HopDongLaoDongConstants.Pending,
                HopDongLaoDongConstants.Signed,
                HopDongLaoDongConstants.Active
            }.Contains(input.TrangThaiMoi), ErrorMessagesCode.HopDongLaoDong.InvalidStatus);
            var user = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);
            var approver = context.HttpContext?.User.FindFirstValue("maNhanVien")?.Trim();
            if (input.TrangThaiMoi == HopDongLaoDongConstants.Signed)
            {
                Require(!string.IsNullOrWhiteSpace(approver) && approver.Length <= 6, ErrorMessagesCode.Common.InvalidApprover);
            }

            await uow.BeginTransactionAsync();
            HopDongDetailDto? transactionResult1;
            try
            {
                HopDongDetailDto current = await data.GetDetailAsync(input.Id, uow) ?? throw new BusinessException(ErrorMessagesCode.HopDongLaoDong.NotFound);
                Require(CanTransition(current.TrangThaiHopDong.Trim(), input.TrangThaiMoi), ErrorMessagesCode.HopDongLaoDong.InvalidTransition);
                Require(await data.ChangeStatusAsync(input, current.TrangThaiHopDong, user, approver, uow) == 1, ErrorMessagesCode.HopDongLaoDong.InvalidDate);
                transactionResult1 = await data.GetDetailAsync(input.Id, uow);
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

            HopDongDetailDto? result = transactionResult1;
            return new()
            {
                Success = true,
                Data = result
            };
        }
        catch (Exception ex)
        {
            return new()
            {
                Message = Failure(ex, ErrorMessagesCode.HopDongLaoDong.StatusUpdateFailed)
            };
        }
    }

    public async Task<CreateHopDongThuViecResponse> CreateFromReceptionAsync(CreateHopDongThuViecTuTiepNhanInput input)
    {
        try
        {
            Validate(input);
            Require(input.TiepNhanId > 0
                && input.NgayKetThuc.HasValue
                && !string.IsNullOrWhiteSpace(input.MaChucVu), ErrorMessagesCode.Common.InvalidInput);
            var probation = config["HopDong:ProbationContractType"];
            Require(!string.IsNullOrWhiteSpace(probation), ErrorMessagesCode.HopDongLaoDong.ConfigurationRequired);
            Require(input.MaLoaiHopDong == probation, ErrorMessagesCode.HopDongLaoDong.InvalidContractType);
            var user = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);
            var activeStatus = ActiveStatus;
            await uow.BeginTransactionAsync();
            CreateHopDongThuViecResult transactionResult2;
            try
            {
                TuyenDungDto source = await data.GetReceptionAsync(input.TiepNhanId, uow) ?? throw new BusinessException(ErrorMessagesCode.TiepNhan.NotFound);
                Require(source.TrangThai.Trim() == "5", ErrorMessagesCode.TiepNhan.InvalidStatus);
                var employeeCode = source.MaNhanVien?.Trim();
                Require(employeeCode != null
                    && employeeCode.Length == 6
                    && DigitsOnly(employeeCode), ErrorMessagesCode.TiepNhan.EmployeeCodeRequired);
                Require(!await data.EmployeeExistsAsync(employeeCode!, uow), ErrorMessagesCode.NhanVien.AlreadyCreated);
                var department = source.MaBoPhanDuKien?.Trim();
                var position = source.MaChucVuDuKien?.Trim();
                Require(!string.IsNullOrWhiteSpace(department)
                    && department.Length <= 2
                    && !string.IsNullOrWhiteSpace(position)
                    && position.Length <= 4, ErrorMessagesCode.Common.InvalidMasterCode);
                HopDongNhanVienBoSungInput extra = input.ThongTinNhanVienBoSung;
                Require(Annotations(extra), ErrorMessagesCode.NhanVien.RequiredFieldsMissing);
                var employee = new NhanVienCreateInput
                {
                    DanToc = extra.DanToc,
                    TonGiao = extra.TonGiao,
                    NoiSinh = extra.NoiSinh,
                    DiaChiThuongTru = extra.DiaChiThuongTru,
                    DiaChiLienHe = extra.DiaChiLienHe,
                    TrinhDoHocVan = extra.TrinhDoHocVan,
                    TrinhDoChuyenMon = extra.TrinhDoChuyenMon,
                    CCCD = extra.CCCD,
                    NgayCap = extra.NgayCap,
                    NoiCap = extra.NoiCap,
                    MaNhanVien = employeeCode!,
                    Ho = source.Ho,
                    TenDem = source.TenDem,
                    Ten = source.Ten,
                    GioiTinh = source.GioiTinh,
                    NgaySinh = source.NgaySinh ?? default,
                    Email = source.Email,
                    SoDienThoai = source.SoDienThoai,
                    NgayTuyenDung = source.NgayBatDauLamViec ?? input.NgayBatDau,
                    TrangThaiNhanVien = activeStatus,
                    NgayNghiViec = null
                };
                Require(Annotations(employee)
                    && employee.NgaySinh != default
                    && employee.NgayCap != default, ErrorMessagesCode.NhanVien.RequiredFieldsMissing);
                Require(await employees.ValidateMasterCodeAsync(employee, uow) == 0, ErrorMessagesCode.Common.InvalidMasterCode);
                try
                {
                    Require(await employees.InsertAsync(employee.MaNhanVien, employee, user, uow) == employee.MaNhanVien, ErrorMessagesCode.NhanVien.CreateFailed);
                }
                catch (SqlException ex)
                {
                    logger.LogError(ex, "Employee insert from reception failed");
                    throw new BusinessException(ErrorMessagesCode.NhanVien.CreateFailed);
                }

                try
                {
                    var jobError = await data.InsertEmployeeJobAsync(employee.MaNhanVien, department!, position!, employee.NgayTuyenDung, input.MaNhanVienQuanLy.Trim(), user, uow);
                    Require(jobError == null, jobError ?? ErrorMessagesCode.NhanVien.JobCreateFailed);
                }
                catch (SqlException ex)
                {
                    logger.LogError(ex, "Employee job insert from reception failed");
                    throw new BusinessException(ErrorMessagesCode.NhanVien.JobCreateFailed);
                }

                input.MaBoPhan = department;
                HopDongDto contract = await Insert(input, employee.MaNhanVien, user);
                Require(await data.LinkReceptionAsync(input.TiepNhanId, employee.MaNhanVien, user, uow) == 1, ErrorMessagesCode.NhanVien.AlreadyCreated);
                transactionResult2 = new CreateHopDongThuViecResult
                {
                    MaNhanVien = employee.MaNhanVien,
                    MaBoPhan = department!,
                    MaHopDong = contract.Id,
                    SoHopDongLaoDong = contract.SoHopDongLaoDong
                };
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

            CreateHopDongThuViecResult result = transactionResult2;
            return new()
            {
                Success = true,
                Data = result
            };
        }
        catch (Exception ex)
        {
            return new()
            {
                Message = Failure(ex, ErrorMessagesCode.HopDongLaoDong.CreateFailed)
            };
        }
    }
}
