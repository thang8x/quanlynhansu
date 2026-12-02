using System.Data;
using HrmsApi.Common;
using System.Text.Json;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public async Task<List<PhanCongCaLoiDto>> AssignAdministrativeMonthAsync(int thang, int nam, string user, string activeStatus, IUnitOfWorks uow)
    {
        var start = new DateTime(nam, thang, 1);
        var end = start.AddMonths(1);
        var now = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(DateTimeOffset.UtcNow, KyChamCongConstants.BusinessTimeZone).DateTime;
        var employees = await db.ExecuteQueryAsync<AdministrativeEmployeeRow>(Sql("AdministrativeEmployees"), connection: uow.Connection, transaction: uow.Transaction);
        var shifts = await db.ExecuteQueryAsync<CaLamViecDto>(Sql("AdministrativeShifts"), connection: uow.Connection, transaction: uow.Transaction);
        var holidays = await db.ExecuteQueryAsync<AdministrativeHolidayRow>(Sql("AdministrativeHolidays"), parameters: [Parameter("@Start", SqlDbType.Date, start), Parameter("@End", SqlDbType.Date, end)], connection: uow.Connection, transaction: uow.Transaction);
        var existing = await db.ExecuteQueryAsync<PhanCongCaDto>(Sql("AdministrativeSchedules"), parameters: [Parameter("@Start", SqlDbType.DateTime2, start), Parameter("@End", SqlDbType.DateTime2, end)], connection: uow.Connection, transaction: uow.Transaction);
        var candidates = AdministrativeMonthPlanner.Plan(thang, nam, now.Date, activeStatus, employees, shifts, holidays, existing);
        var valid = candidates.Where(candidate => candidate.Message.Length == 0).Select(candidate => candidate.Schedule).ToList();
        List<PhanCongCaLoiDto> saved = [];
        if (valid.Count > 0)
        {
            saved = await db.ExecuteQueryAsync<PhanCongCaLoiDto>(Sql("AssignAdministrativeMonthBatch"), parameters:
            [
                Parameter("@Rows", SqlDbType.NVarChar, JsonSerializer.Serialize(valid), -1),
                Parameter("@Now", SqlDbType.DateTime2, now), Parameter("@User", SqlDbType.VarChar, user, KyChamCongConstants.ActorMaxLength)
            ], connection: uow.Connection, transaction: uow.Transaction);
            if (saved.Count != valid.Count)
            {
                throw new InvalidOperationException(LichHanhChinhConstants.InsertFailed);
            }
        }
        var result = new List<PhanCongCaLoiDto>(candidates.Count);
        int savedIndex = 0;
        foreach (var candidate in candidates)
        {
            var row = candidate.Schedule;
            long? id = null;
            if (candidate.Message.Length == 0)
            {
                var inserted = saved[savedIndex++];
                if (inserted.Id is not > 0 || inserted.MaNhanVien != row.MaNhanVien || inserted.NgayLamViec != row.NgayLamViec)
                {
                    throw new InvalidOperationException(LichHanhChinhConstants.InsertFailed);
                }
                id = inserted.Id;
            }
            result.Add(new() { Id = id, MaNhanVien = row.MaNhanVien, NgayLamViec = row.NgayLamViec, Message = candidate.Message });
        }
        return result;
    }
}
