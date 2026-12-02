using System.Data;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    private readonly int _manualTimeout = configuration?.GetValue<int?>(DatabaseDefaults.CommandTimeoutKey)
        ?? DatabaseDefaults.CommandTimeoutSeconds;

    public async Task<List<PhanCongCaManualRowDto>> SavePhanCongCaManualAsync(
        IReadOnlyList<PhanCongCaManualInput> rows, string user, DateTime now,
        IUnitOfWorks uow, CancellationToken cancellationToken)
    {
        var connection = uow.Connection ?? throw new InvalidOperationException(ManualAssignmentConstants.SaveFailed);
        var transaction = uow.Transaction ?? throw new InvalidOperationException(ManualAssignmentConstants.SaveFailed);
        if (!ReferenceEquals(transaction.Connection, connection))
        {
            throw new InvalidOperationException(ManualAssignmentConstants.SaveFailed);
        }
        await using (var stage = new SqlCommand(Sql("ManualStage"), connection, transaction) { CommandTimeout = _manualTimeout })
        {
            await stage.ExecuteNonQueryAsync(cancellationToken);
        }
        using var table = new DataTable();
        table.Columns.Add("RowNo", typeof(int));
        table.Columns.Add("Id", typeof(long));
        table.Columns.Add("NgayLamViec", typeof(DateTime));
        table.Columns.Add("MaNhanVien", typeof(string));
        table.Columns.Add("MaCa", typeof(string));
        table.Columns.Add("MaBoPhan", typeof(string));
        table.Columns.Add("MaChucVu", typeof(string));
        table.Columns.Add("ThoiGianBatDau", typeof(DateTime));
        table.Columns.Add("ThoiGianKetThuc", typeof(DateTime));
        for (int index = 0; index < rows.Count; index++)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var row = rows[index];
            table.Rows.Add(index, (object?)row.Id ?? DBNull.Value, row.NgayLamViec.ToDateTime(TimeOnly.MinValue),
                row.MaNhanVien, row.MaCa, (object?)row.MaBoPhan ?? DBNull.Value,
                (object?)row.MaChucVu ?? DBNull.Value, row.ThoiGianBatDau, row.ThoiGianKetThuc);
        }
        using (var bulk = new SqlBulkCopy(connection, SqlBulkCopyOptions.CheckConstraints, transaction)
        {
            DestinationTableName = ManualAssignmentConstants.StageTable,
            BatchSize = ManualAssignmentConstants.BulkBatchSize,
            BulkCopyTimeout = _manualTimeout
        })
        {
            foreach (DataColumn column in table.Columns)
            {
                bulk.ColumnMappings.Add(column.ColumnName, column.ColumnName);
            }
            await bulk.WriteToServerAsync(table, cancellationToken);
        }
        await using var command = new SqlCommand(Sql("ManualSave"), connection, transaction) { CommandTimeout = _manualTimeout };
        command.Parameters.AddRange(ManualParameters(user, now));
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        return await reader.MapToListAsync<PhanCongCaManualRowDto>(cancellationToken);
    }

    // Kept together so defaults cannot diverge between inserts and updates.
    private static SqlParameter[] ManualParameters(string user, DateTime now) =>
    [
        Parameter("@User", SqlDbType.VarChar, user, KyChamCongConstants.ActorMaxLength),
        Parameter("@Now", SqlDbType.DateTime2, now),
        new("@Hours", SqlDbType.Decimal) { Precision = 5, Scale = 2, Value = XepCaConstants.StandardWorkHours },
        new("@Factor", SqlDbType.Decimal) { Precision = 3, Scale = 2, Value = XepCaConstants.DefaultShiftFactor },
        Parameter("@Status", SqlDbType.Char, ManualAssignmentConstants.Status, 1),
        Parameter("@Source", SqlDbType.Char, ManualAssignmentConstants.Source, 1),
        Parameter("@Cancelled", SqlDbType.Char, XepCaConstants.Cancelled, 1),
        Parameter("@FullShift", SqlDbType.Bit, ManualAssignmentConstants.FullShift),
        Parameter("@FixedSchedule", SqlDbType.Bit, ManualAssignmentConstants.FixedSchedule),
        Parameter("@Insert", SqlDbType.VarChar, ManualAssignmentConstants.Insert, 6),
        Parameter("@Update", SqlDbType.VarChar, ManualAssignmentConstants.Update, 6),
        Parameter("@NotFound", SqlDbType.NVarChar, ManualAssignmentConstants.NotFound, 100),
        Parameter("@AmbiguousId", SqlDbType.NVarChar, ManualAssignmentConstants.AmbiguousId, 100),
        Parameter("@EmployeeMismatch", SqlDbType.NVarChar, ManualAssignmentConstants.EmployeeMismatch, 100),
        Parameter("@NotEditable", SqlDbType.NVarChar, ManualAssignmentConstants.NotEditable, 100),
        Parameter("@InvalidReference", SqlDbType.NVarChar, ManualAssignmentConstants.InvalidReference, 100),
        Parameter("@Overlap", SqlDbType.NVarChar, ManualAssignmentConstants.Overlap, 100),
        Parameter("@Duplicate", SqlDbType.NVarChar, ErrorMessagesCode.XepCa.Duplicate, 100),
        Parameter("@SaveFailed", SqlDbType.NVarChar, ManualAssignmentConstants.SaveFailed, 100)
    ];
}
