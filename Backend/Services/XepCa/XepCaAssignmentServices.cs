using static HrmsApi.Common.ServiceValidation;
using HrmsApi.Common;
using System.Text.Json;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    private string ActiveStatus
    {
        get
        {
            var value = config["XepCa:ActiveEmployeeStatus"] ?? config["HopDong:ActiveEmployeeStatus"];
            Require(value is { Length: 1 }, ErrorMessagesCode.XepCa.ConfigurationRequired);
            return value!;
        }
    }

    private static void AssignmentDate(DateTime date)
    {
        Require(date.Date > DateTime.MinValue.Date && date.Date < DateTime.MaxValue.Date.AddDays(-2), ErrorMessagesCode.XepCa.InvalidDateRange);
    }

    private static void BatchRange(DateTime from, DateTime to)
    {
        ValidateRange(from, to);
        AssignmentDate(from);
        AssignmentDate(to);
        Require((to.Date - from.Date).TotalDays <= 366, ErrorMessagesCode.XepCa.InvalidDateRange);
    }

    private static void ValidateBulkRows(IReadOnlyCollection<PhanCongHangLoatRowInput>? rows)
    {
        Require(rows is { Count: > 0 and <= 10000 }, ErrorMessagesCode.XepCa.InvalidInput);
        foreach (var row in rows!)
        {
            Require(Annotations(row), ErrorMessagesCode.XepCa.InvalidInput);
            Require(row.MaNhanVien.Trim().Length is > 0 and <= 6
                && IdentifierCharacters(row.MaNhanVien)
                && row.MaCa.Trim().Length is > 0 and <= 5
                && row.MaCa.All(char.IsAscii), ErrorMessagesCode.XepCa.InvalidInput);
            Require(row.MaBoPhan is null || row.MaBoPhan.Trim().Length == 2, ErrorMessagesCode.XepCa.InvalidInput);
            Require(row.MaChucVu is null || row.MaChucVu.Trim().Length <= 4, ErrorMessagesCode.XepCa.InvalidInput);
            Require(row.TrangThai == "2" && row.NguonPhanCong is "1" or "2" or "3" or "4", ErrorMessagesCode.XepCa.InvalidInput);
            Require((row.GhiChu?.Length ?? 0) <= 500, ErrorMessagesCode.XepCa.InvalidInput);
            AssignmentDate(row.NgayLamViec);
            AssignmentDate(row.ThoiGianBatDau);
            AssignmentDate(row.ThoiGianKetThuc);
            Require(row.ThoiGianKetThuc >= row.ThoiGianBatDau
                && row.ThoiGianBatDau.Ticks % TimeSpan.TicksPerSecond == 0
                && row.ThoiGianKetThuc.Ticks % TimeSpan.TicksPerSecond == 0,
                ErrorMessagesCode.XepCa.InvalidInput);
        }
    }

    private static List<string> Employees(List<string>? employees, DateTime from, DateTime to)
    {
        Require(employees is { Count: > 0 and <= 1000 }, ErrorMessagesCode.XepCa.InvalidInput);
        var result = new List<string>();
        var uniqueEmployees = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var employee in employees!)
        {
            var code = employee?.Trim() ?? string.Empty;
            Require(code.Length is > 0 and <= 6
                && IdentifierCharacters(code)
                && uniqueEmployees.Add(code), ErrorMessagesCode.XepCa.InvalidInput);
            result.Add(code);
        }

        Require(result.Count * (to.Date - from.Date).TotalDays <= 10000, ErrorMessagesCode.XepCa.InvalidInput);
        return result;
    }

    private static void ValidateAssignment(PhanCongCaInput input)
    {
        Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
        AssignmentDate(input.NgayLamViec);
        input.MaNhanVien = input.MaNhanVien.Trim();
        input.MaCa = input.MaCa.Trim();
        if (input is UpdatePhanCongCaInput update && update.MaLoaiNghiPhep != null)
        {
            update.MaLoaiNghiPhep = update.MaLoaiNghiPhep.Trim();
        }

        Require(input.MaNhanVien.Length > 0 && input.MaCa.Length > 0 && AsciiCharacters(input.MaCa), ErrorMessagesCode.XepCa.InvalidInput);
    }

    private async Task<List<PhanCongCaLoiDto>> Assign(string employees, DateTime from, DateTime to, string? shift, string? template, string? department, int source, string? note, long? updateId = null, TimeSpan? startTime = null, TimeSpan? endTime = null, bool? toanCa = null, string? maLoaiNghiPhep = null)
    {
        try
        {
            return await data.AssignAsync(employees, from, to, shift, template, department, source, note, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), ActiveStatus, updateId, uow, startTime, endTime, toanCa, maLoaiNghiPhep);
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            throw new BusinessException(ErrorMessagesCode.XepCa.Duplicate);
        }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.BusinessRule
            && (ex.Message == ErrorMessagesCode.XepCa.TemplateNotFound || ex.Message == ErrorMessagesCode.XepCa.DepartmentNotFound))
        {
            throw new BusinessException(ex.Message);
        }
    }

    private static PhanCongHangLoatDto BulkResult(List<PhanCongCaLoiDto> rows)
    {
        var result = new PhanCongHangLoatDto
        {
            TongSo = rows.Count,
            Loi = []
        };
        foreach (var row in rows)
        {
            if (row.Id.HasValue && row.Message.Length == 0)
                result.ThanhCong++;
            else
                result.ThatBai++;
            if (row.Message.Length > 0)
                result.Loi.Add(row);
        }

        return result;
    }

    public async Task<ActionResults<List<NhanVienXepCaDto>>> GetNhanVienXepCaAsync(string? department, string? employee, string? keyword, string? workType, bool? active)
    {
        try
        {
            Require(workType is null or "1" or "C", ErrorMessagesCode.XepCa.InvalidWorkType);
            ValidateFilters(department, employee);
            Require((Clean(keyword)?.Length ?? 0) <= 200, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            department = DepartmentFilter(department);
            // Scheduling only exposes active employees; false never opens the inactive population.
            if (active == false)
            {
                return new()
                {
                    Data = []
                };
            }

            return new()
            {
                Data = await data.GetEmployeesAsync(department, Clean(employee), Clean(keyword), workType, ActiveStatus)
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

    public async Task<ActionResults<List<NhanVienChuaXepCaDto>>> GetNhanVienChuaXepCaAsync(DateTime tuNgay, DateTime denNgay, string? department, string? keyword)
    {
        try
        {
            ValidateRange(tuNgay, denNgay);
            Require((Clean(keyword)?.Length ?? 0) <= 200, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            department = DepartmentFilter(department);
            var rows = await data.GetNhanVienChuaXepCaAsync(tuNgay.Date, denNgay.Date, Clean(department), Clean(keyword), ActiveStatus);
            var groups = new Dictionary<(string? , string? , string? , string? , string? , string? ), NhanVienChuaXepCaDto>();
            var result = new List<NhanVienChuaXepCaDto>();
            foreach (var row in rows)
            {
                var key = (row.MaNhanVien, row.HoTen, row.MaBoPhan, row.TenBoPhan, row.MaChucVu, row.TenChucVu);
                if (!groups.TryGetValue(key, out var employee))
                {
                    employee = new NhanVienChuaXepCaDto
                    {
                        MaNhanVien = row.MaNhanVien,
                        HoTen = row.HoTen,
                        MaBoPhan = row.MaBoPhan,
                        TenBoPhan = row.TenBoPhan,
                        MaChucVu = row.MaChucVu,
                        TenChucVu = row.TenChucVu,
                        DanhSachNgayXepCa = []
                    };
                    groups.Add(key, employee);
                    result.Add(employee);
                }

                var date = row.NgayLamViec.Date;
                if (!employee.DanhSachNgayXepCa.Contains(date))
                    employee.DanhSachNgayXepCa.Add(date);
            }

            foreach (var employee in result)
                employee.DanhSachNgayXepCa.Sort();
            result = result.OrderBy(EmployeeDepartment).ThenBy(EmployeeCode).ToList();
            return new()
            {
                Data = result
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

    private static string? EmployeeDepartment(NhanVienChuaXepCaDto employee)
    {
        return employee.MaBoPhan;
    }

    private static string EmployeeCode(NhanVienChuaXepCaDto employee)
    {
        return employee.MaNhanVien;
    }

    private async Task<ActionResults<PhanCongCaDto>> SaveAssignment(PhanCongCaInput input, long? id)
    {
        try
        {
            ValidateAssignment(input);
            Require(id == null || id > 0, ErrorMessagesCode.XepCa.InvalidInput);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var update = input as UpdatePhanCongCaInput;
            var status = ActiveStatus;
            await uow.BeginTransactionAsync();
            PhanCongCaDto transactionResult1;
            try
            {
                long scheduleId;
                if (id == null)
                {
                    input.MaBoPhan = Clean(input.MaBoPhan);
                    input.MaChucVu = Clean(input.MaChucVu);
                    Require(input.NgayLamViec.Year >= 1753, ErrorMessagesCode.XepCa.InvalidDateRange);
                    Require(input.MaBoPhan == null || (input.MaBoPhan.Length == 2 && ValidCode(input.MaBoPhan, 2)), ErrorMessagesCode.XepCa.InvalidInput);
                    Require(input.MaChucVu == null || ValidCode(input.MaChucVu, 4), ErrorMessagesCode.XepCa.InvalidInput);
                    Require(input.GioBatDau >= TimeSpan.Zero && input.GioBatDau < TimeSpan.FromDays(1)
                        && input.GioKetThuc >= TimeSpan.Zero && input.GioKetThuc < TimeSpan.FromDays(1),
                        ErrorMessagesCode.XepCa.InvalidInput);
                    scheduleId = await data.CreateIndividualAssignmentAsync(input,
                        context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), status, uow);
                    Require(scheduleId > 0, ErrorMessagesCode.XepCa.InternalError);
                }
                else
                {
                    List<PhanCongCaLoiDto> rows = await Assign(JsonSerializer.Serialize(new[] { input.MaNhanVien }), input.NgayLamViec.Date, input.NgayLamViec.Date.AddDays(1), input.MaCa, null, null, 1, input.GhiChu, id, input.GioBatDau, input.GioKetThuc, update?.ToanCa, update?.MaLoaiNghiPhep);
                    Require(rows.Count == 1, ErrorMessagesCode.XepCa.InternalError);
                    Require(rows[0].Message.Length == 0
                        && rows[0].Id.HasValue, rows[0].Message.Length > 0 ? rows[0].Message : ErrorMessagesCode.XepCa.InternalError);
                    scheduleId = rows[0].Id!.Value;
                }
                PhanCongCaDto? schedule = await data.GetScheduleAsync(scheduleId, input.NgayLamViec, uow);
                Require(schedule != null, ErrorMessagesCode.XepCa.InternalError);
                transactionResult1 = schedule!;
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
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.BusinessRule)
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint)
        {
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.Duplicate };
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

    public Task<ActionResults<PhanCongCaDto>> CreatePhanCongCaAsync(PhanCongCaInput input)
    {
        return SaveAssignment(input, null);
    }

    public Task<ActionResults<PhanCongCaDto>> UpdatePhanCongCaAsync(UpdatePhanCongCaInput input)
    {
        return input == null ? Task.FromResult(new ActionResults<PhanCongCaDto> { IsResults = false, Message = ErrorMessagesCode.XepCa.InvalidInput }) : SaveAssignment(input, input.Id);
    }

    public async Task<ActionResults<PhanCongHangLoatDto>> CreatePhanCongHangLoatAsync(PhanCongHangLoatInput input)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
            if (input.DanhSachPhanCong is { Count: > 0 })
            {
                ValidateBulkRows(input.DanhSachPhanCong);
                context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
                await uow.BeginTransactionAsync();
                PhanCongHangLoatDto transactionResult2;
                try
                {
                    transactionResult2 = BulkResult(await data.AssignRowsAsync(JsonSerializer.Serialize(input.DanhSachPhanCong), context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), ActiveStatus, uow));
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

            Require(input.TuNgay.HasValue
                && input.DenNgay.HasValue
                && !string.IsNullOrWhiteSpace(input.MaCa), ErrorMessagesCode.XepCa.InvalidInput);
            BatchRange(input.TuNgay!.Value, input.DenNgay!.Value);
            input.MaCa = input.MaCa!.Trim();
            Require(input.MaCa.Length > 0 && AsciiCharacters(input.MaCa), ErrorMessagesCode.XepCa.InvalidInput);
            List<string> employees = Employees(input.DanhSachMaNhanVien, input.TuNgay.Value, input.DenNgay.Value);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            input.MaBoPhan = DepartmentFilter(input.MaBoPhan)!;
            Require(input.MaBoPhan != null, ErrorMessagesCode.XepCa.InvalidInput);
            var status = ActiveStatus;
            await uow.BeginTransactionAsync();
            PhanCongHangLoatDto transactionResult3;
            try
            {
                transactionResult3 = BulkResult(await Assign(JsonSerializer.Serialize(employees), input.TuNgay.Value, input.DenNgay.Value, input.MaCa, null, input.MaBoPhan, input.NguonPhanCong ?? 1, input.GhiChu, startTime: input.GioBatDau, endTime: input.GioKetThuc));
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

    public async Task<ActionResults<PhanCongHangLoatDto>> CreateLichHanhChinhAsync(int thang, int nam)
    {
        try
        {
            Require(thang is >= 1 and <= 12 && nam is >= 1 and <= 9998, ErrorMessagesCode.XepCa.InvalidInput);
            var user = context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var activeStatus = ActiveStatus;
            await uow.BeginTransactionAsync();
            List<PhanCongCaLoiDto> transactionResult4;
            try
            {
                transactionResult4 = await data.AssignAdministrativeMonthAsync(thang, nam, user, activeStatus, uow);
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
                Data = BulkResult(transactionResult4)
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

    public async Task<ActionResults<PhanCongHangLoatDto>> ApplyLichLamViecMauAsync(ApDungMauLichInput input)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
            BatchRange(input.TuNgay, input.DenNgay);
            input.MaMau = input.MaMau.Trim();
            Require(input.MaMau.Length > 0, ErrorMessagesCode.XepCa.InvalidInput);
            List<string> employees = Employees(input.DanhSachMaNhanVien, input.TuNgay, input.DenNgay);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var status = ActiveStatus;
            await uow.BeginTransactionAsync();
            PhanCongHangLoatDto transactionResult5;
            try
            {
                transactionResult5 = BulkResult(await Assign(JsonSerializer.Serialize(employees), input.TuNgay, input.DenNgay, null, input.MaMau, null, 2, null));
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

    public async Task<ActionResults<bool?>> CreateYeuCauDoiCaAsync(YeuCauDoiCaInput input)
    {
        try
        {
            Require(Annotations(input), ErrorMessagesCode.XepCa.InvalidInput);
            AssignmentDate(input.NgayLamViec);
            input.MaNhanVienDoi = input.MaNhanVienDoi.Trim();
            input.MaCaMoi = input.MaCaMoi.Trim();
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var employee = Employee();
            var status = ActiveStatus;
            Require(input.MaNhanVienDoi.Length > 0
                && input.MaNhanVienDoi != employee
                && input.MaCaMoi.Length > 0
                && AsciiCharacters(input.MaCaMoi), ErrorMessagesCode.XepCa.InvalidInput);
            await uow.BeginTransactionAsync();
            bool transactionResult6;
            try
            {
                SqlResult(await data.CreateSwapAsync(input, employee, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), status, uow));
                transactionResult6 = true;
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

    public async Task<ActionResults<YeuCauDoiCaDto>> ApproveYeuCauDoiCaAsync(long id, DateTime date)
    {
        try
        {
            Require(id > 0, ErrorMessagesCode.XepCa.InvalidInput);
            AssignmentDate(date);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            var employee = Employee();
            var status = ActiveStatus;
            await uow.BeginTransactionAsync();
            YeuCauDoiCaDto transactionResult7;
            try
            {
                SqlResult(await data.ApproveSwapAsync(id, date, employee, context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50), status, uow));
                YeuCauDoiCaDto? request = await data.GetSwapAsync(id, date, uow);
                Require(request != null, ErrorMessagesCode.XepCa.InternalError);
                transactionResult7 = request!;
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
