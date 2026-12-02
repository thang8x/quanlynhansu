using System.Data;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public async Task<List<SwapScheduleRow>> GetSwapSchedulesAsync(long requestId, long otherId, IUnitOfWorks uow)
    {
        // Two separate SELECTs guarantee ascending lock acquisition, not just sorted output.
        var firstId = requestId;
        var secondId = otherId;
        if (firstId > secondId)
        {
            firstId = otherId;
            secondId = requestId;
        }
        var rows = await db.ExecuteQueryAsync<SwapScheduleRow>(Sql("GetSwapSchedules"),
            parameters: [Parameter("@Id", SqlDbType.BigInt, firstId)], connection: uow.Connection, transaction: uow.Transaction);
        var secondRows = await db.ExecuteQueryAsync<SwapScheduleRow>(Sql("GetSwapSchedules"),
            parameters: [Parameter("@Id", SqlDbType.BigInt, secondId)], connection: uow.Connection, transaction: uow.Transaction);
        foreach (var row in secondRows)
        {
            rows.Add(row);
        }
        return rows;
    }

    public Task<List<SwapScheduleRow>> GetSwapEmployeeSchedulesAsync(string employee, string otherEmployee, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<SwapScheduleRow>(Sql("GetSwapEmployeeSchedules"), parameters:
        [Parameter("@Employee", SqlDbType.Char, employee, 6), Parameter("@OtherEmployee", SqlDbType.Char, otherEmployee, 6)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<SwapLeaveRow>> GetSwapLeavesAsync(string employee, string otherEmployee, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<SwapLeaveRow>(Sql("GetSwapLeaves"), parameters:
        [Parameter("@Employee", SqlDbType.Char, employee, 6), Parameter("@OtherEmployee", SqlDbType.Char, otherEmployee, 6)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<SwapDemandRow>> GetSwapDemandsAsync(string department, string otherDepartment, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<SwapDemandRow>(Sql("GetSwapDemands"), parameters:
        [Parameter("@Department", SqlDbType.Char, department, 2), Parameter("@OtherDepartment", SqlDbType.Char, otherDepartment, 2)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<SwapScheduleRow>> GetSwapStaffingSchedulesAsync(string department, string otherDepartment,
        DateTime date, DateTime otherDate, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<SwapScheduleRow>(Sql("GetSwapStaffingSchedules"), parameters:
        [Parameter("@Department",SqlDbType.Char,department,2),Parameter("@OtherDepartment",SqlDbType.Char,otherDepartment,2),
         Parameter("@Date",SqlDbType.Date,date),Parameter("@OtherDate",SqlDbType.Date,otherDate)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateSwapScheduleAsync(PhanCongCaDto schedule, DateTime originalDate, string user, IUnitOfWorks uow)
    {
        return db.ExecuteNonQueryAsync(Sql("UpdateSwapSchedule"), parameters:
        [
            Parameter("@Id",SqlDbType.BigInt,schedule.Id),
            Parameter("@OriginalDate",SqlDbType.Date,originalDate),
            Parameter("@NgayLamViec",SqlDbType.Date,schedule.NgayLamViec),
            Parameter("@MaNhanVien",SqlDbType.Char,schedule.MaNhanVien,6),
            Parameter("@MaCa",SqlDbType.Char,schedule.MaCa,5),
            Parameter("@ThoiGianBatDau",SqlDbType.DateTime2,schedule.ThoiGianBatDau),
            Parameter("@ThoiGianKetThuc",SqlDbType.DateTime2,schedule.ThoiGianKetThuc),
            Parameter("@GioCongChuan",SqlDbType.Decimal,schedule.GioCongChuan),
            Parameter("@HeSoCa",SqlDbType.Decimal,schedule.HeSoCa),
            Parameter("@ToanCa",SqlDbType.Bit,schedule.ToanCa),
            Parameter("@GhiChu",SqlDbType.NVarChar,schedule.GhiChu,500),
            Parameter("@NguonPhanCong",SqlDbType.Char,schedule.NguonPhanCong,1),
            Parameter("@Cancelled",SqlDbType.Char,HrmsApi.Constants.DoiCaConstants.Cancelled,1),
            Parameter("@User",SqlDbType.VarChar,user,50)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public async Task<YeuCauDoiCaDto?> InsertCompletedSwapAsync(YeuCauDoiCaDto request, string user, IUnitOfWorks uow)
    {
        var id = await db.ExecuteScalarAsync<long>(Sql("GetNextSwapId"), connection: uow.Connection, transaction: uow.Transaction);
        var executedAt = await db.ExecuteScalarAsync<DateTime>(Sql("GetSwapTimestamp"), connection: uow.Connection, transaction: uow.Transaction);
        return await db.ExecuteSingleAsync<YeuCauDoiCaDto>(Sql("InsertCompletedSwap"), parameters:
        [
            Parameter("@NgayLamViec", SqlDbType.Date, request.NgayLamViec),
            Parameter("@NgayLamViecCu", SqlDbType.Date, request.NgayLamViecCu),
            Parameter("@Id",SqlDbType.BigInt,id),
            Parameter("@ActorEmployee",SqlDbType.Char,request.NguoiDuyet,6),
            Parameter("@ExecutedAt",SqlDbType.DateTime2,executedAt),
            Parameter("@Employee", SqlDbType.Char, request.MaNhanVienYeuCau, 6),
            Parameter("@OtherEmployee", SqlDbType.Char, request.MaNhanVienDoi, 6),
            Parameter("@MaCaCu", SqlDbType.Char, request.MaCaCu, 5),
            Parameter("@MaCaMoi", SqlDbType.Char, request.MaCaMoi, 5),
            Parameter("@LyDo", SqlDbType.NVarChar, request.LyDo, 500),
            Parameter("@TrangThai", SqlDbType.Char, request.TrangThai, 1),
            Parameter("@User", SqlDbType.VarChar, user, 50)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }
}


