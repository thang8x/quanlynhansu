using System.Data;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using Microsoft.Data.SqlClient;
namespace HrmsApi.Repositories.DongBoChamCong;

public sealed class AttendanceSyncRepository(IDbHelper db,IConfiguration configuration)
{
    private readonly int timeout=configuration.GetValue<int?>(DatabaseDefaults.CommandTimeoutKey) ?? DatabaseDefaults.CommandTimeoutSeconds;
    public Task<SqlConnection> OpenAsync(CancellationToken ct)=>db.CreateConnectionAsync(ct);
    public static SqlParameter P(string name,SqlDbType type,object? value,int size=0)=>new(name,type) {Size=size,Value=value ?? DBNull.Value};
    private SqlCommand Command(string operation,SqlConnection connection,SqlTransaction? transaction,SqlParameter[] parameters)
    {
        var command=new SqlCommand(LoadQuery.SqlLoadQuery($"HrmsApi.Sql.DongBoChamCong.Attendance_{operation}.sql"),connection,transaction){CommandTimeout=timeout};
        command.Parameters.AddRange(parameters);return command;
    }
    public async Task<List<T>> ReadAsync<T>(string operation,SqlConnection connection,SqlTransaction? transaction,CancellationToken ct,params SqlParameter[] parameters) where T:new()
    {
        await using var command=Command(operation,connection,transaction,parameters);
        await using var reader=await command.ExecuteReaderAsync(ct);return await reader.MapToListAsync<T>(ct);
    }
    public async Task<long> ScalarAsync(string operation,SqlConnection connection,SqlTransaction? transaction,CancellationToken ct,params SqlParameter[] parameters)
    {
        await using var command=Command(operation,connection,transaction,parameters);return Convert.ToInt64(await command.ExecuteScalarAsync(ct));
    }
    public async Task<int> ExecuteAsync(string operation,SqlConnection connection,SqlTransaction? transaction,CancellationToken ct,params SqlParameter[] parameters)
    {
        await using var command=Command(operation,connection,transaction,parameters);return await command.ExecuteNonQueryAsync(ct);
    }
    public async Task StageAsync(long batch,IEnumerable<RawAttendanceEvent> rows,SqlConnection connection,SqlTransaction transaction,CancellationToken ct)
    {
        using var table=new DataTable();table.Columns.Add("DotDongBoId",typeof(long));table.Columns.Add("RowNumber",typeof(int));table.Columns.Add("RawData",typeof(string));
        foreach(var row in rows)table.Rows.Add(batch,row.RowNumber,JsonSerializer.Serialize(row));
        using var bulk=new SqlBulkCopy(connection,SqlBulkCopyOptions.CheckConstraints,transaction) {DestinationTableName="dbo.ChamCongImportStaging",BatchSize=HrmsApi.Constants.AttendanceSyncConstants.BulkBatchSize,BulkCopyTimeout=timeout};
        foreach(DataColumn col in table.Columns)bulk.ColumnMappings.Add(col.ColumnName,col.ColumnName);
        await bulk.WriteToServerAsync(table,ct);
    }
    public async Task TechnicalErrorsAsync(long batch,IEnumerable<RawAttendanceEvent> rows,DateTime now,SqlConnection connection,SqlTransaction transaction,CancellationToken ct)
    {
        using var table=new DataTable();
        table.Columns.Add("DotDongBoId",typeof(long));table.Columns.Add("SoDongExcel",typeof(int));
        table.Columns.Add("MaNguoiDungMay",typeof(string));table.Columns.Add("ThoiGianQuetRaw",typeof(string));
        table.Columns.Add("MaLoi",typeof(string));table.Columns.Add("NoiDungLoi",typeof(string));table.Columns.Add("RawData",typeof(string));
        table.Columns.Add("TrangThai",typeof(string));table.Columns.Add("CreatedAt",typeof(DateTime));
        foreach(var row in rows)table.Rows.Add(batch,row.RowNumber,row.UserId.Length>HrmsApi.Constants.AttendanceSyncConstants.UserIdMaxLength || row.UserId.Any(c=>c>127)?DBNull.Value:row.UserId,
            row.Timestamp.Length>100?row.Timestamp[..100]:row.Timestamp,HrmsApi.Constants.AttendanceSyncConstants.SqlInsertFailed,
            HrmsApi.Constants.AttendanceSyncConstants.SqlInsertFailed,JsonSerializer.Serialize(row),HrmsApi.Constants.AttendanceSyncConstants.NewError,now);
        using var bulk=new SqlBulkCopy(connection,SqlBulkCopyOptions.CheckConstraints,transaction) {DestinationTableName="dbo.LoiDongBoChamCong",BatchSize=HrmsApi.Constants.AttendanceSyncConstants.BulkBatchSize,BulkCopyTimeout=timeout};
        foreach(DataColumn col in table.Columns)bulk.ColumnMappings.Add(col.ColumnName,col.ColumnName);
        await bulk.WriteToServerAsync(table,ct);
    }

    public async Task BulkAsync(string destination,DataTable table,SqlConnection connection,SqlTransaction transaction,CancellationToken ct)
    {
        if(table.Rows.Count==0)return;
        using var bulk=new SqlBulkCopy(connection,SqlBulkCopyOptions.CheckConstraints,transaction)
        {DestinationTableName=destination,BatchSize=HrmsApi.Constants.AttendanceSyncConstants.BulkBatchSize,BulkCopyTimeout=timeout};
        foreach(DataColumn col in table.Columns)bulk.ColumnMappings.Add(col.ColumnName,col.ColumnName);
        await bulk.WriteToServerAsync(table,ct);
    }

}
