using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using HrmsApi.Common;
using HrmsApi.Constants;
using QdnsErrors = HrmsApi.Constants.ErrorMessagesCode.QuyetDinhNhanSu;
using HrmsApi.Dto;
using HrmsApi.Dto.QuyetDinhNhanSu;
using HrmsApi.Repositories;
using HrmsApi.Repositories.QuyetDinhNhanSu;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
namespace HrmsApi.Services.QuyetDinhNhanSu;

public class QuyetDinhService(IQuyetDinhData data, IUnitOfWorks uow, IHttpContextAccessor context, ILogger<QuyetDinhService> logger)
{
    public static readonly string[] Statuses = ["01", "02", "03", "04", "05", "99"];
    private string User() => context.CurrentUserName(50) ?? throw new BusinessException(QdnsErrors.Forbidden);
    private bool Role(params string[] roles) => roles.Any(role => context.HttpContext?.User.IsInRole(role) == true);
    private bool Grant(string permission) => context.HttpContext?.User.HasClaim("permission", permission) == true;
    private void Manage() { if (!Role("0", "2", "3") && !Grant("QDNS_MANAGE")) throw new BusinessException(QdnsErrors.Forbidden); }
    private void Own(QuyetDinhDto doc, string user) { if (Role("3") && !Role("0", "2") && doc.CreatedBy != user && !Grant("QDNS_MANAGE")) throw new BusinessException(QdnsErrors.Forbidden); }
    public static bool CanTransition(string from, string to) => from != "99" && (to == "99" || (from, to) is ("01", "02") or ("02", "03") or ("02", "04") or ("03", "02") or ("04", "03") or ("04", "05"));
    public static bool ValidVersion(string? value) => value != null && Regex.IsMatch(value, "^0x[0-9a-fA-F]{16}$");
    public static string? Validate(QuyetDinhSaveInput? input)
    {
        bool Annotations(object value) => Validator.TryValidateObject(value, new ValidationContext(value), [], true);
        bool Money(decimal value) => value >= 0 && value <= 9999999999999999.99m && decimal.Round(value, 2) == value;
        bool Date(DateTime value) => value.Year >= 1900;
        bool Pair(string calculation, string unit) => (calculation, unit) is ("CO_DINH", "V") or ("TY_LE", "P");
        if (input == null || !Annotations(input) || string.IsNullOrWhiteSpace(input.TieuDe) || !new[] { "ALL", "DEPARTMENT", "EMPLOYEE" }.Contains(input.PhamViApDung)
            || input.CachXacDinhDoiTuong is not ("B" or "N") || !Date(input.NgayQuyetDinh) || input.NgayHieuLuc.Date < input.NgayQuyetDinh.Date
            || input.NhanViens == null || input.NhanViens.Count > 5000 || input.NhanViens.Any(x => x == null)) return QdnsErrors.InvalidInput;
        if (input.NhanViens.Select(x => x.MaNhanVien).Distinct().Count() != input.NhanViens.Count) return QdnsErrors.DuplicateEmployee;
        if (input.NhanViens.Sum(x => (long)(x.Luongs?.Count ?? 0) + (x.BoNhiems?.Count ?? 0)) > 50000) return QdnsErrors.DetailLimitExceeded;
        foreach (var employee in input.NhanViens)
        {
            if (!Annotations(employee) || employee.NguonDoiTuong is not ("B" or "N") || employee.BoNhiems == null || employee.Luongs == null) return QdnsErrors.InvalidEmployee;
            foreach (var job in employee.BoNhiems)
            {
                if (job == null || !Annotations(job) || job.LoaiBienDong is not ("D" or "B" or "M") || job.NgayHieuLuc.Date < input.NgayHieuLuc.Date
                    || (job.LoaiBienDong != "M" && (!ServiceValidation.ValidCode(job.MaBoPhanMoi, 2) || !ServiceValidation.ValidCode(job.MaChucVuMoi, 4)))) return QdnsErrors.InvalidAppointment;
            }
            foreach (var salary in employee.Luongs)
            {
                if (salary == null || !Annotations(salary) || salary.ThanhPhanLuongId <= 0 || !Money(salary.GiaTriCu) || !Money(salary.GiaTriMoi)
                    || !Pair(salary.CachTinhCu, salary.DonViGiaTriCu) || !Pair(salary.CachTinhMoi, salary.DonViGiaTriMoi)
                    || salary.NgayBatDau.Date < input.NgayHieuLuc.Date || salary.NgayKetThuc?.Date < salary.NgayBatDau.Date
                    || salary.MucTinhHangMucCuId <= 0 || salary.MucTinhHangMucMoiId <= 0
                    || (salary.TyLeDieuChinh is decimal ratio && (Math.Abs(ratio) > 99999.9999m || decimal.Round(ratio, 4) != ratio))) return QdnsErrors.InvalidSalary;
            }
            foreach (var group in employee.Luongs.GroupBy(x => x.ThanhPhanLuongId))
            {
                DateTime? previousEnd = null; bool first = true;
                foreach (var salary in group.OrderBy(x => x.NgayBatDau))
                {
                    if (!first && salary.NgayBatDau <= (previousEnd ?? DateTime.MaxValue)) return QdnsErrors.SalaryPeriodOverlap;
                    previousEnd = salary.NgayKetThuc; first = false;
                }
            }
            if (employee.BoNhiems.GroupBy(x => x.NgayHieuLuc.Date).Any(x => x.Count() > 1)) return QdnsErrors.AppointmentDateDuplicate;
        }
        return null;
    }
    private async Task<ActionResults<T>> Read<T>(Func<Task<T>> run)
    {
        try { User(); return Success(await run()); } catch (Exception ex) { return Error<T>(ex); }
    }
    private ActionResults<T> Error<T>(Exception ex)
    {
        if (ex is BusinessException) return Failure<T>(QdnsErrors.IsKnown(ex.Message) ? ex.Message : QdnsErrors.InternalError);
        if (ex is SqlException sql && sql.Number == 51000) return Failure<T>(QdnsErrors.IsKnown(sql.Message) ? sql.Message : QdnsErrors.DetailsInvalid);
        logger.LogError(ex, "Decision operation failed"); return Failure<T>(QdnsErrors.InternalError);
    }
    public Task<ActionResults<QuyetDinhPage>> ListAsync(string? keyword = null, string? trangThai = null, int pageIndex = 1, int pageSize = 20) => Read(async () =>
    {
        if (pageIndex < 1 || pageSize is < 1 or > 100 || (trangThai != null && !Statuses.Contains(trangThai))) throw new BusinessException(QdnsErrors.InvalidFilter);
        return await data.GetPageAsync(string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim(), trangThai, pageIndex, pageSize);
    });
    public Task<ActionResults<List<QuyetDinhSalaryDto>>> SalarySnapshotAsync(string employee, DateTime? date) => Read(async () =>
    {
        if (!Regex.IsMatch(employee ?? "", @"^\d{6}$")) throw new BusinessException(QdnsErrors.InvalidEmployee);
        return await data.SalarySnapshotAsync(employee!, date ?? DateTime.Today);
    });
    public Task<ActionResults<List<DecisionSalaryComponent>>> SalaryComponentsAsync() => Read(() => data.SalaryComponentsAsync());
    public Task<ActionResults<QuyetDinhDto>> GetAsync(long id) => Read(async () => await data.GetAsync(id) ?? throw new BusinessException(QdnsErrors.NotFound));
    public async Task<ActionResults<QuyetDinhDto>> SaveAsync(QuyetDinhSaveInput input)
    {
        bool begun = false;
        try
        {
            var user = User(); Manage(); var invalid = Validate(input); if (invalid != null) throw new BusinessException(invalid);
            input.TieuDe = input.TieuDe.Trim(); input.SoQuyetDinh = string.IsNullOrWhiteSpace(input.SoQuyetDinh) ? null : input.SoQuyetDinh.Trim();
            if (input is QuyetDinhUpdateInput update && (update.Id <= 0 || !ValidVersion(update.RowVersion))) throw new BusinessException(QdnsErrors.Conflict);
            await uow.BeginTransactionAsync(); begun = true; long id;
            if (input is QuyetDinhUpdateInput edit)
            {
                var current = await data.GetAsync(edit.Id, uow, true) ?? throw new BusinessException(QdnsErrors.NotFound); Own(current, user);
                if (!string.Equals(current.RowVersion, edit.RowVersion, StringComparison.OrdinalIgnoreCase)) throw new BusinessException(QdnsErrors.Conflict);
                if (current.TrangThai is not ("01" or "03")) throw new BusinessException(QdnsErrors.Locked);
                await data.UpdateAsync(edit, user, uow); id = edit.Id;
            }
            else id = await data.InsertAsync(input, user, uow);
            await data.SaveChildrenAsync(id, input, user, uow);
            var result = await data.GetAsync(id, uow) ?? throw new BusinessException(QdnsErrors.NotFound);
            await uow.CommitAsync(); begun = false; return Success(result);
        }
        catch (Exception ex) { if (begun) await uow.RollbackAsync(); return Error<QuyetDinhDto>(ex); }
    }
    public async Task<ActionResults<QuyetDinhDto>> ChangeStatusAsync(QuyetDinhStatusInput input, bool cancel = false)
    {
        bool begun = false;
        try
        {
            var user = User(); if (input == null || input.Id <= 0 || !ValidVersion(input.RowVersion)) throw new BusinessException(QdnsErrors.Conflict);
            if (cancel) input.TrangThai = "99";
            if (input.TrangThai is "03" or "04") { if (!Role("0", "1", "2") && !Grant("QDNS_STATUS")) throw new BusinessException(QdnsErrors.Forbidden); } else Manage();
            await uow.BeginTransactionAsync(); begun = true;
            var current = await data.GetAsync(input.Id, uow, true) ?? throw new BusinessException(QdnsErrors.NotFound);
            if (input.TrangThai is "02" or "99") Own(current, user);
            if (!string.Equals(current.RowVersion, input.RowVersion, StringComparison.OrdinalIgnoreCase)) throw new BusinessException(QdnsErrors.Conflict);
            if (!CanTransition(current.TrangThai, input.TrangThai)) throw new BusinessException(QdnsErrors.InvalidTransition);
            if (input.TrangThai is "02" or "04" or "05" && current.SoNhanVien == 0) throw new BusinessException(QdnsErrors.EmployeeRequired);
            await data.ChangeStatusAsync(input, user, uow);
            var result = await data.GetAsync(input.Id, uow) ?? throw new BusinessException(QdnsErrors.NotFound);
            await uow.CommitAsync(); begun = false; return Success(result);
        }
        catch (Exception ex) { if (begun) await uow.RollbackAsync(); return Error<QuyetDinhDto>(ex); }
    }
}
