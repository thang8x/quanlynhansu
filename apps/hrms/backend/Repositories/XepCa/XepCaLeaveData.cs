using System.Data;
using HrmsApi.Dto.XepCa;
namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public Task<List<NhanVienXepCaDto>> GetLeaveEmployeeAsync(string employee, IUnitOfWorks uow) =>
        db.ExecuteQueryAsync<NhanVienXepCaDto>(Sql("LeaveEmployee"), parameters: [Parameter("@Employee", SqlDbType.Char, employee, 6)], connection: uow.Connection, transaction: uow.Transaction);
    public async Task<bool> LeaveTypeExistsAsync(string code, IUnitOfWorks uow) =>
        await db.ExecuteScalarAsync<int>(Sql("LeaveType"), parameters: [Parameter("@Code", SqlDbType.Char, code, 5)], connection: uow.Connection, transaction: uow.Transaction) > 0;
    public Task<List<PhanCongCaDto>> GetLeaveSchedulesAsync(string employee, DateTime from, DateTime to, IUnitOfWorks uow) =>
        db.ExecuteQueryAsync<PhanCongCaDto>(Sql("LeaveSchedules"), parameters: [Parameter("@Employee", SqlDbType.Char, employee, 6), Parameter("@From", SqlDbType.Date, from), Parameter("@To", SqlDbType.Date, to)], connection: uow.Connection, transaction: uow.Transaction);
    public async Task<bool> LeaveOverlapsAsync(NhanVienNghiPhepInput input, IUnitOfWorks uow) =>
        await db.ExecuteScalarAsync<int>(Sql("LeaveOverlap"), parameters: [Parameter("@Employee", SqlDbType.Char, input.MaNhanVien, 6), Parameter("@From", SqlDbType.DateTime, input.TuNgay), Parameter("@To", SqlDbType.DateTime, input.DenNgay)], connection: uow.Connection, transaction: uow.Transaction) > 0;
    public Task<long> InsertLeaveAsync(NhanVienNghiPhepDto leave, string user, DateTime now, IUnitOfWorks uow) =>
        db.ExecuteScalarAsync<long>(Sql("CreateLeave"), parameters: [
            Parameter("@MaNhanVien", SqlDbType.Char, leave.MaNhanVien, 6),
            Parameter("@NgayDangKyLichNghi", SqlDbType.Date, leave.NgayDangKyLichNghi),
            Parameter("@TuNgay", SqlDbType.DateTime, leave.TuNgay), Parameter("@DenNgay", SqlDbType.DateTime, leave.DenNgay),
            Parameter("@LyDoNghi", SqlDbType.NVarChar, leave.LyDoNghi, -1), Parameter("@LoaiNghiPhep", SqlDbType.Char, leave.LoaiNghiPhep, 5),
            new Microsoft.Data.SqlClient.SqlParameter("@SoNgayNghi", SqlDbType.Decimal) { Precision = 5, Scale = 2, Value = leave.SoNgayNghi },
            Parameter("@User", SqlDbType.NVarChar, user, 20), Parameter("@Now", SqlDbType.DateTime, now)
        ], connection: uow.Connection, transaction: uow.Transaction);
    public Task<int> UpdateLeaveScheduleAsync(PhanCongCaDto row, string code, string user, DateTime now, IUnitOfWorks uow) =>
        db.ExecuteNonQueryAsync(Sql("UpdateLeaveSchedule"), parameters: [
            Parameter("@Id", SqlDbType.BigInt, row.Id), Parameter("@Date", SqlDbType.Date, row.NgayLamViec),
            Parameter("@Employee", SqlDbType.Char, row.MaNhanVien, 6), Parameter("@Code", SqlDbType.Char, code, 5),
            Parameter("@Full", SqlDbType.Bit, row.ToanCa), Parameter("@Start", SqlDbType.DateTime, row.ThoiGianBatDau),
            Parameter("@End", SqlDbType.DateTime, row.ThoiGianKetThuc), Parameter("@User", SqlDbType.NVarChar, user, 20), Parameter("@Now", SqlDbType.DateTime, now)
        ], connection: uow.Connection, transaction: uow.Transaction);
}
