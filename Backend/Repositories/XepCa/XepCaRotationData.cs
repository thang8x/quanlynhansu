using System.Data;
using HrmsApi.Dto.XepCa;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public Task<List<RotationEmployee>> GetRotationEmployeesAsync(string department, DateTime from,
        DateTime to, string activeStatus, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<RotationEmployee>(Sql("RotationEmployees"), parameters:
        [Parameter("@MaBoPhan", SqlDbType.Char, department, 2), Parameter("@TuNgay", SqlDbType.Date, from),
         Parameter("@DenNgay", SqlDbType.Date, to), Parameter("@ActiveStatus", SqlDbType.Char, activeStatus, 1)],
         connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<CaLamViecDto>> GetRotationShiftsAsync(string department, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<CaLamViecDto>(Sql("GetCaLamViec"), parameters:
        [Parameter("@MaCa", SqlDbType.Char, null, 5), Parameter("@MaBoPhan", SqlDbType.Char, department, 2),
         Parameter("@LoaiHinhLamViec", SqlDbType.VarChar, "C", 2), Parameter("@IsActive", SqlDbType.Bit, true)],
         connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<RotationDemand>> GetRotationDemandAsync(string department, DateTime from,
        DateTime to, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<RotationDemand>(Sql("RotationDemand"), parameters:
        [Parameter("@MaBoPhan", SqlDbType.Char, department, 2), Parameter("@TuNgay", SqlDbType.Date, from),
         Parameter("@DenNgay", SqlDbType.Date, to)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<RotationFixedShift>> GetRotationFixedShiftsAsync(string department, DateTime from,
        DateTime to, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<RotationFixedShift>(Sql("RotationFixedShifts"), parameters:
        [Parameter("@MaBoPhan", SqlDbType.Char, department, 2), Parameter("@TuNgay", SqlDbType.Date, from),
         Parameter("@DenNgay", SqlDbType.Date, to)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<RotationExistingSchedule>> GetRotationExistingAsync(string department, DateTime from,
        DateTime to, IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<RotationExistingSchedule>(Sql("RotationExisting"), parameters:
        [Parameter("@MaBoPhan", SqlDbType.Char, department, 2), Parameter("@TuNgay", SqlDbType.Date, from),
         Parameter("@DenNgay", SqlDbType.Date, to)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<LichXoayCaRowDto>> SaveRotationAsync(string rowsJson, string department, string user,
        IUnitOfWorks uow)
    {
        return db.ExecuteQueryAsync<LichXoayCaRowDto>(Sql("SaveRotation"), parameters:
        [Parameter("@Rows", SqlDbType.NVarChar, rowsJson, -1), Parameter("@MaBoPhan", SqlDbType.Char, department, 2),
         Parameter("@User", SqlDbType.VarChar, user, 50)], connection: uow.Connection, transaction: uow.Transaction);
    }
}
