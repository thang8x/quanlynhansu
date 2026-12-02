using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData(IDbHelper db, IAdoNetExecute adoNet, IConfiguration? configuration = null) : IXepCaData
{
    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.XepCa.XepCa_{operation}.sql");
    }

    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0)
    {
        return new(name, type) { Size = size, Value = value ?? DBNull.Value };
    }

    public Task<List<CaLamViecDto>> GetCaLamViecAsync(string? maBoPhan, string? loaiHinhLamViec, bool? isActive, string? maCa = null)
    {
        return db.ExecuteQueryAsync<CaLamViecDto>(Sql("GetCaLamViec"), parameters:
        [
            Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            Parameter("@LoaiHinhLamViec", SqlDbType.Char, loaiHinhLamViec, 1),
            Parameter("@IsActive", SqlDbType.Bit, isActive),
            Parameter("@MaCa", SqlDbType.Char, maCa, 5)
        ]);
    }

    public Task<string?> SaveCaLamViecAsync(CaLamViecInput input, bool create, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("SaveCaLamViec"), parameters:
        [
            .. Audit(user),
            Parameter("@MaCa", SqlDbType.Char, input.MaCa, 5),
            Parameter("@TenCa", SqlDbType.NVarChar, input.TenCa, 100),
            Parameter("@KyHieuCa", SqlDbType.VarChar, input.KyHieuCa, 10),
            Parameter("@LoaiHinhLamViec", SqlDbType.Char, input.LoaiHinhLamViec, 1),
            Parameter("@LoaiCa", SqlDbType.Char, input.LoaiCa, 1),
            Parameter("@GioBatDau", SqlDbType.Time, input.GioBatDau),
            Parameter("@GioKetThuc", SqlDbType.Time, input.GioKetThuc),
            Parameter("@QuaNgay", SqlDbType.Bit, input.QuaNgay),
            Parameter("@SoGioLam", SqlDbType.Decimal, input.SoGioLam),
            Parameter("@SoPhutNghi", SqlDbType.Int, input.SoPhutNghi),
            Parameter("@TinhCaDem", SqlDbType.Bit, input.TinhCaDem),
            Parameter("@ChoPhepOT", SqlDbType.Bit, input.ChoPhepOT),
            Parameter("@TinhNgayLe", SqlDbType.Bit, input.TinhNgayLe),
            Parameter("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2),
            Parameter("@IsActive", SqlDbType.Bit, input.IsActive),
            Parameter("@Create", SqlDbType.Bit, create)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> DeleteCaLamViecAsync(string maCa, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("DeleteCaLamViec"), parameters:
        [.. Audit(user), Parameter("@MaCa", SqlDbType.Char, maCa, 5)],
        connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<PhanCongCaDto>> GetPhanCongCaAsync(DateOnly tuNgay, DateOnly denNgay,
        string? maBoPhan, string? maNhanVien, string? trangThai)
    {
        return db.ExecuteQueryAsync<PhanCongCaDto>(Sql("GetPhanCongCa"), parameters:
        [
            Parameter("@TuNgay", SqlDbType.Date, tuNgay),
            Parameter("@DenNgay", SqlDbType.Date, denNgay),
            Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            Parameter("@MaNhanVien", SqlDbType.Char, maNhanVien, 6),
            Parameter("@TrangThai", SqlDbType.Char, trangThai, 1)
        ]);
    }

    public Task<List<LichLamViecMauDto>> GetTemplatesAsync(string? code, string? department, bool? active, IUnitOfWorks? uow = null)
    {
        return db.ExecuteQueryAsync<LichLamViecMauDto>(Sql("GetTemplates"), parameters: [
            Parameter("@MaMau", SqlDbType.VarChar, code, 20), Parameter("@MaBoPhan", SqlDbType.Char, department, 2), Parameter("@IsActive", SqlDbType.Bit, active) ], connection: uow?.Connection, transaction: uow?.Transaction);
    }

    private static SqlParameter[] Audit(string user)
    {
        return [Parameter("@User", SqlDbType.VarChar, user, 50)];
    }

    public Task<string?> SaveTemplateAsync(LichLamViecMauInput input, bool create, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("SaveTemplate"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@MaMau", SqlDbType.VarChar, input.MaMau, 20), Parameter("@TenMau", SqlDbType.NVarChar, input.TenMau, 100),
                Parameter("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2), Parameter("@IsActive", SqlDbType.Bit, input.IsActive),
                Parameter("@Create", SqlDbType.Bit, create), Parameter("@Days", SqlDbType.NVarChar, System.Text.Json.JsonSerializer.Serialize(input.NgayTrongTuan), -1)
            },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> DeleteTemplateAsync(string code, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("DeleteTemplate"), parameters: [.. Audit(user), Parameter("@MaMau", SqlDbType.VarChar, code, 20)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> ChangeScheduleStatusAsync(long id, DateTime date, string next, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("ChangeScheduleStatus"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@Id", SqlDbType.BigInt, id), Parameter("@NgayLamViec", SqlDbType.Date, date.Date), Parameter("@Next", SqlDbType.Char, next, 1) },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> LockSchedulesAsync(LockPhanCongCaInput input, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("LockSchedules"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@TuNgay", SqlDbType.Date, input.TuNgay.Date), Parameter("@DenNgay", SqlDbType.Date, input.DenNgay.Date),
                Parameter("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2), Parameter("@MaNhanVien", SqlDbType.Char, input.MaNhanVien, 6)
            },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> ApproveWeeklySchedulesAsync(DateOnly weekStart, string? department, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("ApproveWeeklySchedules"), parameters:
        [
            .. Audit(user),
            Parameter("@TuNgay", SqlDbType.Date, weekStart),
            Parameter("@DenNgay", SqlDbType.Date, weekStart.AddDays(7)),
            Parameter("@MaBoPhan", SqlDbType.Char, department, 2)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<YeuCauDoiCaDto>> GetSwapRequestsAsync(DateTime from, DateTime to, string? status)
    {
        return db.ExecuteQueryAsync<YeuCauDoiCaDto>(Sql("GetSwapRequests"), parameters: [
            Parameter("@TuNgay", SqlDbType.Date, from.Date), Parameter("@DenNgay", SqlDbType.Date, to.Date),
            Parameter("@TrangThai", SqlDbType.Char, status, 1) ]);
    }

    public Task<string?> ChangeSwapStatusAsync(long id, DateTime date, string next, string user, string employee, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("ChangeSwapStatus"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@Id", SqlDbType.BigInt, id), Parameter("@NgayLamViec", SqlDbType.Date, date.Date), Parameter("@Next", SqlDbType.Char, next, 1), Parameter("@Employee", SqlDbType.Char, employee, 6)
            },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<NhanVienXepCaDto>> GetEmployeesAsync(string? department, string? employee, string? keyword, string? workType, string activeStatus)
    {
        return db.ExecuteQueryAsync<NhanVienXepCaDto>(Sql("GetEmployees"), parameters: [
            Parameter("@MaBoPhan", SqlDbType.Char, department, 2), Parameter("@MaNhanVien", SqlDbType.Char, employee, 6),
            Parameter("@Keyword", SqlDbType.NVarChar, keyword, 200), Parameter("@LoaiHinhLamViec", SqlDbType.Char, workType, 1), Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1) ]);
    }

    public Task<List<NhanVienChuaXepCaRowDto>> GetNhanVienChuaXepCaAsync(DateTime tuNgay, DateTime denNgay, string? department, string? keyword, string activeStatus)
    {
        return db.ExecuteQueryAsync<NhanVienChuaXepCaRowDto>(Sql("GetNhanVienChuaXepCa"), parameters: [
            Parameter("@TuNgay", SqlDbType.Date, tuNgay.Date),
            Parameter("@DenNgay", SqlDbType.Date, denNgay.Date),
            Parameter("@MaBoPhan", SqlDbType.Char, department, 2),
            Parameter("@Keyword", SqlDbType.NVarChar, keyword, 200),
            Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1)
        ]);
    }

    public Task<long> CreateIndividualAssignmentAsync(PhanCongCaInput input, string user, string activeStatus, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<long>(Sql("CreateIndividualAssignment"), parameters:
        [
            .. Audit(user),
            Parameter("@MaNhanVien", SqlDbType.Char, input.MaNhanVien, 6),
            Parameter("@NgayLamViec", SqlDbType.Date, input.NgayLamViec.Date),
            Parameter("@MaCa", SqlDbType.Char, input.MaCa, 5),
            Parameter("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2),
            Parameter("@MaChucVu", SqlDbType.Char, input.MaChucVu, 4),
            Parameter("@GioBatDau", SqlDbType.Time, input.GioBatDau),
            Parameter("@GioKetThuc", SqlDbType.Time, input.GioKetThuc),
            Parameter("@Note", SqlDbType.NVarChar, input.GhiChu, 500),
            Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<PhanCongCaLoiDto>> AssignAsync(string employeesJson, DateTime from, DateTime to, string? shift, string? template,
        string? department, int source, string? note, string user, string activeStatus, long? updateId, IUnitOfWorks uow,
        TimeSpan? startTime = null, TimeSpan? endTime = null, bool? toanCa = null, string? maLoaiNghiPhep = null)
    {
        return db.ExecuteQueryAsync<PhanCongCaLoiDto>(Sql("Assign"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@Employees", SqlDbType.NVarChar, employeesJson, -1), Parameter("@TuNgay", SqlDbType.Date, from.Date), Parameter("@DenNgay", SqlDbType.Date, to.Date),
                Parameter("@MaCa", SqlDbType.Char, shift, 5), Parameter("@MaMau", SqlDbType.VarChar, template, 20), Parameter("@MaBoPhan", SqlDbType.Char, department, 2),
                Parameter("@GioBatDau", SqlDbType.Time, startTime), Parameter("@GioKetThuc", SqlDbType.Time, endTime),
                Parameter("@ToanCa", SqlDbType.Bit, toanCa), Parameter("@MaLoaiNghiPhep", SqlDbType.Char, maLoaiNghiPhep, 5),
                Parameter("@Source", SqlDbType.Char, source.ToString(), 1), Parameter("@Note", SqlDbType.NVarChar, note, 500),
                Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1), Parameter("@UpdateId", SqlDbType.BigInt, updateId)
            },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<PhanCongCaLoiDto>> AssignRowsAsync(string assignmentsJson, string user, string activeStatus, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<PhanCongCaLoiDto>(Sql("AssignRows"), parameters:
        [
            .. Audit(user),
            Parameter("@Assignments", SqlDbType.NVarChar, assignmentsJson, -1),
            Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<PhanCongCaDto?> GetScheduleAsync(long id, DateTime date, IUnitOfWorks uow)
    {
        return db.ExecuteSingleAsync<PhanCongCaDto>(Sql("GetSchedule"), parameters: [Parameter("@Id", SqlDbType.BigInt, id), Parameter("@NgayLamViec", SqlDbType.Date, date.Date)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<YeuCauDoiCaDto?> GetSwapAsync(long id, DateTime date, IUnitOfWorks uow)
    {
        return db.ExecuteSingleAsync<YeuCauDoiCaDto>(Sql("GetSwap"), parameters: [Parameter("@Id", SqlDbType.BigInt, id), Parameter("@NgayLamViec", SqlDbType.Date, date.Date)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> CreateSwapAsync(YeuCauDoiCaInput input, string employee, string user, string activeStatus, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("CreateSwap"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@NgayLamViec", SqlDbType.Date, input.NgayLamViec.Date), Parameter("@Employee", SqlDbType.Char, employee, 6),
                Parameter("@Other", SqlDbType.Char, input.MaNhanVienDoi, 6), Parameter("@NewShift", SqlDbType.Char, input.MaCaMoi, 5),
                Parameter("@Reason", SqlDbType.NVarChar, input.LyDo, 500), Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1)
            },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> ApproveSwapAsync(long id, DateTime date, string approver, string user, string activeStatus, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("ApproveSwap"), parameters:
        [
            .. Audit(user),
            .. new[] {
                Parameter("@Id", SqlDbType.BigInt, id), Parameter("@NgayLamViec", SqlDbType.Date, date.Date),
                Parameter("@Approver", SqlDbType.Char, approver, 6), Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1)
            },
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    /**
     * Get danh sach ca theo ngay cu the
     * 
     * <param name="boPhan">Bo phan</param>
     * <param name="selectedNgay">Ngay lua chon</param>
     * <param name="uow">Connection</param>
     **/
    public async Task<List<PhanCongCaDto>> GetDanhSachCaTheoNgayAsync(string selectedNgay, string boPhan, IUnitOfWorks uow)
    {
        return await db.ExecuteQueryAsync<PhanCongCaDto>(Sql("LichCaTheoNgay"),
            parameters:
            new[] {
                    Parameter("@SelectedDate", SqlDbType.NVarChar, selectedNgay),
                    Parameter("@MaBoPhan", SqlDbType.Char, boPhan)
                }
            , connection: uow.Connection);
    }
}


