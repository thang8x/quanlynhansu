using System.Data;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public Task<LeaveApprovalRequest?> GetLeaveForApprovalAsync(long id, IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<LeaveApprovalRequest>(Sql("GetLeaveForApproval"), parameters:
        [Parameter("@Id", SqlDbType.BigInt, id)], connection: uow.Connection, transaction: uow.Transaction);

    public Task<List<LeaveApprovalSchedule>> GetLeaveApprovalSchedulesAsync(
        string employee, DateTime from, DateTime to, IUnitOfWorks uow) =>
        db.ExecuteQueryAsync<LeaveApprovalSchedule>(Sql("LeaveApprovalSchedules"), parameters:
        [
            Parameter("@Employee", SqlDbType.Char, employee, 6),
            Parameter("@From", SqlDbType.Date, from), Parameter("@To", SqlDbType.Date, to)
        ], connection: uow.Connection, transaction: uow.Transaction);

    public async Task<bool> HasApprovedLeaveOverlapAsync(
        long id, string employee, DateTime from, DateTime to, IUnitOfWorks uow) =>
        await db.ExecuteScalarAsync<int>(Sql("ApprovedLeaveOverlap"), parameters:
        [
            Parameter("@Id", SqlDbType.BigInt, id), Parameter("@Employee", SqlDbType.Char, employee, 6),
            Parameter("@From", SqlDbType.DateTime, from), Parameter("@To", SqlDbType.DateTime, to)
        ], connection: uow.Connection, transaction: uow.Transaction) > 0;

    public Task<DuyetDonNghiPhepDto?> SaveLeaveApprovalAsync(LeaveApprovalRequest leave, string changesJson,
        string approver, string user, DateTime now, IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<DuyetDonNghiPhepDto>(Sql("SaveLeaveApproval"), parameters:
        [
            Parameter("@Id", SqlDbType.BigInt, leave.Id), Parameter("@Employee", SqlDbType.Char, leave.MaNhanVien, 6),
            Parameter("@Department", SqlDbType.Char, leave.MaBoPhan, 2), Parameter("@Position", SqlDbType.Char, leave.MaChucVu, 4),
            Parameter("@Code", SqlDbType.Char, leave.LoaiNghiPhep, 2), Parameter("@Rows", SqlDbType.NVarChar, changesJson, -1),
            Parameter("@Approver", SqlDbType.Char, approver, 6),
            Parameter("@User", SqlDbType.NVarChar, user, 20), Parameter("@Now", SqlDbType.DateTime, now)
        ], connection: uow.Connection, transaction: uow.Transaction);
}
