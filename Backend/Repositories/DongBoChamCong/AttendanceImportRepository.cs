using System.Data;
using System.Globalization;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Infrastructure.Queue;
using HrmsApi.Infrastructure.Storage;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Options;
using C = HrmsApi.Constants.AttendanceImportV2Constants;
using E = HrmsApi.Constants.ErrorMessagesCode.AttendanceImport;

namespace HrmsApi.Repositories.DongBoChamCong;

public sealed class AttendanceImportRepository(IDbHelper db, IOptions<AttendanceImportV2Options> options,
    IImportFileStorage storage) : IAttendanceImportRepository
{
    private AttendanceImportV2Options Settings => options.Value;
    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };
    private SqlCommand Command(SqlConnection connection, string sql, SqlTransaction? tx = null, params SqlParameter[] parameters)
    {
        var command = new SqlCommand(sql, connection, tx) { CommandTimeout = Settings.CommandTimeoutSeconds };
        command.Parameters.AddRange(parameters);
        return command;
    }
    private SqlCommand Query(SqlConnection connection, string operation, SqlTransaction? tx = null, params SqlParameter[] parameters) =>
        Command(connection, LoadQuery.SqlLoadQuery($"HrmsApi.Sql.DongBoChamCong.ImportV2_{operation}.sql"), tx, parameters);
    private async Task<SqlConnection> OpenAsync(CancellationToken ct)
    {
        var connection = await db.CreateConnectionAsync(ct);
        try
        {
            await using var check = Query(connection, "Schema");
            if (Convert.ToInt32(await check.ExecuteScalarAsync(ct)) != 1)
                throw new AttendanceImportException(503, E.ImportSchemaRequired);
            return connection;
        }
        catch { await connection.DisposeAsync(); throw; }
    }
    private static string Resource(long id) => $"HRMS:AttendanceImportV2:{id}";

    public async Task<long> CreateAsync(StoredAttendanceFile file, string actor, string parserId, string correlation, CancellationToken ct)
    {
        await using var connection = await OpenAsync(ct);
        await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync(ct);
        await using var command = Query(connection, "CreateJob", transaction,
            P("@Name", SqlDbType.NVarChar, file.Name, 255), P("@Key", SqlDbType.NVarChar, file.Key, 1000),
            P("@Hash", SqlDbType.Char, file.Hash, 64), P("@Size", SqlDbType.BigInt, file.Size),
            P("@Actor", SqlDbType.NVarChar, actor, 100), P("@Parser", SqlDbType.NVarChar, parserId, 100),
            P("@Source", SqlDbType.VarChar, Settings.Source, 30), P("@SourceEvent", SqlDbType.VarChar, Settings.SourceEvent, 100),
            P("@Correlation", SqlDbType.NVarChar, correlation, 100));
        long id = Convert.ToInt64(await command.ExecuteScalarAsync(ct));
        await transaction.CommitAsync(ct);
        return id;
    }
    public async Task<ImportJobDto?> GetAsync(long id, string actor, CancellationToken ct)
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeout.CancelAfter(TimeSpan.FromSeconds(Settings.StatusTimeoutSeconds));
        try
        {
            await using var connection = await OpenAsync(timeout.Token);
            try
            {
                await using var command = Query(connection, "GetJob", null,
                    P("@Id", SqlDbType.BigInt, id), P("@Actor", SqlDbType.NVarChar, actor, 100));
                // Validated integer configuration only. Never let polling inherit a 120-second worker timeout.
                command.CommandText = "SET LOCK_TIMEOUT " + Settings.StatusLockTimeoutMilliseconds.ToString(CultureInfo.InvariantCulture) + ";\n" + command.CommandText;
                command.CommandTimeout = Settings.StatusTimeoutSeconds;
                await using var reader = await command.ExecuteReaderAsync(timeout.Token);
                return (await reader.MapToListAsync<ImportJobDto>(timeout.Token)).SingleOrDefault();
            }
            finally
            {
                // LOCK_TIMEOUT is session state; restore it before returning this connection to the pool.
                try
                {
                    await using var reset = new SqlCommand("SET LOCK_TIMEOUT -1;", connection) { CommandTimeout = 1 };
                    await reset.ExecuteNonQueryAsync(CancellationToken.None);
                }
                catch { SqlConnection.ClearPool(connection); }
            }
        }
        catch (SqlException ex) when (ex.Number is 1222 or -2)
        {
            throw new AttendanceImportException(503, E.StatusBusy);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested && timeout.IsCancellationRequested)
        {
            throw new AttendanceImportException(503, E.StatusBusy);
        }
    }
    public async Task<AttendanceImportPage> PreviewAsync(long id, int page, int pageSize, byte? status, CancellationToken ct)
    {
        await using var connection = await OpenAsync(ct);
        await using var command = Query(connection, "Preview", null, P("@Id", SqlDbType.BigInt, id),
            P("@Status", SqlDbType.TinyInt, status), P("@Skip", SqlDbType.BigInt, ((long)page - 1) * pageSize), P("@Take", SqlDbType.Int, pageSize));
        await using var reader = await command.ExecuteReaderAsync(ct);
        await reader.ReadAsync(ct);
        long total = reader.GetInt64(0);
        await reader.NextResultAsync(ct);
        var items = new List<AttendancePreviewV2Dto>();
        while (await reader.ReadAsync(ct)) items.Add(new()
        {
            Id = reader.GetInt64(0), LineNumber = reader.GetInt64(1), EmployeeCode = reader.IsDBNull(2) ? null : reader.GetString(2).TrimEnd(),
            PunchTime = reader.IsDBNull(3) ? null : reader.GetDateTime(3), MachineCode = reader.IsDBNull(4) ? null : reader.GetString(4),
            Status = C.RowStatus(reader.GetByte(5)), ErrorMessage = reader.IsDBNull(6) ? null : reader.GetString(6)
        });
        return new(items, page, pageSize, total);
    }
    public async Task<bool> TransitionAsync(long id, string actor, string next, CancellationToken ct)
    {
        await using var connection = await OpenAsync(ct);
        await using var command = Query(connection, "Transition", null, P("@Id", SqlDbType.BigInt, id),
            P("@Actor", SqlDbType.NVarChar, actor, 100), P("@Next", SqlDbType.VarChar, next, 20),
            P("@Source", SqlDbType.VarChar, Settings.Source, 30), P("@SourceEvent", SqlDbType.VarChar, Settings.SourceEvent, 100));
        return Convert.ToInt32(await command.ExecuteScalarAsync(ct)) == 1;
    }

    public async Task<ImportJobLease?> TryClaimAsync(CancellationToken ct)
    {
        var connection = await OpenAsync(ct);
        try
        {
            var ids = new List<long>();
            await using (var command = Query(connection, "Candidates"))
            await using (var reader = await command.ExecuteReaderAsync(ct))
                while (await reader.ReadAsync(ct)) ids.Add(reader.GetInt64(0));
            foreach (var id in ids)
            {
                await using var acquire = Command(connection, "DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource=@Resource,@LockMode='Exclusive',@LockOwner='Session',@LockTimeout=0; SELECT @r;",
                    null, P("@Resource", SqlDbType.NVarChar, Resource(id), 255));
                if (Convert.ToInt32(await acquire.ExecuteScalarAsync(ct)) < 0) continue;
                await using var claim = Query(connection, "Claim", null, P("@Id", SqlDbType.BigInt, id));
                await using (var reader = await claim.ExecuteReaderAsync(ct))
                {
                    if (await reader.ReadAsync(ct))
                    {
                        var job = new AttendanceImportJob
                        {
                            Info = new() { JobId = id, Status = reader.GetString(1), LastProcessedLine = reader.GetInt64(6) },
                            StorageKey = reader.GetString(2), CreatedBy = reader.GetString(3), ParserId = reader.GetString(4),
                            AttemptCount = reader.GetInt32(5), Source = reader.GetString(7), SourceEvent = reader.GetString(8)
                        };
                        return new(connection, job);
                    }
                }
                await ReleaseAsync(connection, id, ct);
            }
            await connection.DisposeAsync();
            return null;
        }
        catch { SqlConnection.ClearPool(connection); await connection.DisposeAsync(); throw; }
    }
    public static async Task ReleaseAsync(SqlConnection connection, long id, CancellationToken ct)
    {
        await using var release = new SqlCommand("EXEC sys.sp_releaseapplock @Resource=@Resource,@LockOwner='Session';", connection);
        release.Parameters.Add(P("@Resource", SqlDbType.NVarChar, Resource(id), 255));
        await release.ExecuteNonQueryAsync(ct);
    }
    private async Task<bool> GuardAsync(ImportJobLease lease, string status, SqlTransaction tx, CancellationToken ct, bool lockJob = false)
    {
        var sql = """
            IF ISNULL(APPLOCK_MODE('public',@Resource,'Session'),'NoLock')<>'Exclusive' THROW 50001,'Import lease lost.',1;
            SELECT COUNT(*) FROM dbo.ChamCongImportJob{JOB_HINT} WHERE Id=@Id AND TrangThai=@Status;
            """;
        // The session application lock excludes another worker. Heavy batch work must not hold the status row.
        sql = sql.Replace("{JOB_HINT}", lockJob ? " WITH(UPDLOCK,HOLDLOCK)" : "");
        await using var command = Command(lease.Connection, sql, tx, P("@Resource", SqlDbType.NVarChar, Resource(lease.Job.Info.JobId), 255),
            P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId), P("@Status", SqlDbType.VarChar, status, 20));
        return Convert.ToInt32(await command.ExecuteScalarAsync(ct)) == 1;
    }
    public async Task ValidateRawSchemaAsync(ImportJobLease lease, CancellationToken ct)
    {
        if (lease.Job.Info.Status == C.Importing && (!Settings.RawSchemaVerified || string.IsNullOrWhiteSpace(lease.Job.Source) || string.IsNullOrWhiteSpace(lease.Job.SourceEvent)))
            throw new AttendanceImportException(409, E.SchemaRequired);
        // Reuse inspected repository contract. No DDL or partition changes are made here.
        await using var command = Command(lease.Connection, LoadQuery.SqlLoadQuery("HrmsApi.Sql.DongBoChamCong.Attendance_Schema.sql"));
        await using (var reader = await command.ExecuteReaderAsync(ct))
        {
            var columns = await reader.MapToListAsync<Services.DongBoChamCong.AttendanceSchemaColumn>(ct);
            bool Has(string table, string name, string type, int minLength = 0) => columns.Any(c => c.TableName == table && c.ColumnName == name
                && c.TypeName == type && (minLength == 0 || c.MaxLength >= minLength));
            var required = new[] { "Id", "ThoiGianQuet", "MaThietBi", "MaNguoiDungMay", "MaNhanVien", "Nguon", "LoaiSuKien", "MaSuKienNguon", "MaYeuCauBoSung", "LyDo", "CreatedBy", "CreatedAt", "DotDongBoId" };
            if (required.Any(n => !columns.Any(c => c.TableName == "DuLieuChamCongGoc" && c.ColumnName == n))
                || !Has("DuLieuChamCongGoc", "MaThietBi", "int")
                || !columns.Any(c => c.TableName == "DuLieuChamCongGoc" && c.ColumnName == "ThoiGianQuet" && c.TypeName == "datetime2" && c.Scale == 0)
                || !columns.Any(c => c.TableName == "DuLieuChamCongGoc" && c.ColumnName == "Nguon" && c.TypeName is "char" or "varchar" && c.MaxLength >= lease.Job.Source.Length)
                || !columns.Any(c => c.TableName == "DuLieuChamCongGoc" && c.ColumnName == "MaSuKienNguon" && c.MaxLength >= lease.Job.SourceEvent.Length)
                || new[] { "MaThietBi", "MaNguoiDungMay", "MaNhanVien", "TuNgay", "DenNgay" }.Any(n => !columns.Any(c => c.TableName == "NhanVienMaChamCong" && c.ColumnName == n)))
                throw new AttendanceImportException(409, E.SchemaRequired);
        }
    }
    private async Task ValidatePartitionsAsync(ImportJobLease lease, DataTable? table, SqlTransaction tx, CancellationToken ct)
    {
        await using var command = Command(lease.Connection, LoadQuery.SqlLoadQuery("HrmsApi.Sql.DongBoChamCong.Attendance_PartitionBounds.sql"), tx);
        await using var reader = await command.ExecuteReaderAsync(ct);
        var bounds = await reader.MapToListAsync<Services.DongBoChamCong.AttendancePartitionBoundary>(ct);
        if (table != null)
        {
            foreach (DataRow row in table.Rows)
                if (row["TrangThai"] is byte status && status == 0 && row["ThoiGianChamCong"] is DateTime punch
                    && !Services.DongBoChamCong.AttendancePartitionPolicy.Contains(punch, bounds))
                { row["TrangThai"] = (byte)4; row["ThongBaoLoi"] = E.PartitionRequired; }
        }
        else
        {
            // Existing boundaries are rechecked before every import batch.
            await reader.DisposeAsync();
            await using var times = Command(lease.Connection,
                "SELECT TOP(@Take) ThoiGianChamCong FROM dbo.ChamCongImportStaging WHERE ImportJobId=@Id AND TrangThai=1 ORDER BY Id;", tx,
                P("@Take", SqlDbType.Int, Settings.BatchSize), P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
            await using var values = await times.ExecuteReaderAsync(ct);
            while (await values.ReadAsync(ct)) if (!Services.DongBoChamCong.AttendancePartitionPolicy.Contains(values.GetDateTime(0), bounds))
                throw new AttendanceImportException(409, E.PartitionRequired);
        }
    }
    public async Task<bool> StageAsync(ImportJobLease lease, IReadOnlyList<AttendanceDatRow> rows, CancellationToken ct)
    {
        if (rows.Count == 0 || rows.Count > Settings.BatchSize) throw new ArgumentOutOfRangeException(nameof(rows));
        await using var tx = (SqlTransaction)await lease.Connection.BeginTransactionAsync(ct);
        if (!await GuardAsync(lease, C.Processing, tx, ct)) return false;
        // Read the committed checkpoint inside the transaction, including after a lost commit acknowledgement.
        await using var checkpoint = Command(lease.Connection, "SELECT LastProcessedLine FROM dbo.ChamCongImportJobMetadata WHERE ImportJobId=@Id;", tx, P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
        long last = Convert.ToInt64(await checkpoint.ExecuteScalarAsync(ct));
        using var table = new DataTable();
        table.Columns.Add("ImportJobId", typeof(long)); table.Columns.Add("SoDong", typeof(long));
        table.Columns.Add("MaNhanVien", typeof(string)); table.Columns.Add("MaMay", typeof(string));
        table.Columns.Add("ThoiGianChamCong", typeof(DateTime)); table.Columns.Add("DuLieuGoc", typeof(string));
        table.Columns.Add("TrangThai", typeof(byte)); table.Columns.Add("ThongBaoLoi", typeof(string));
        using var metadata = new DataTable();
        metadata.Columns.Add("ImportJobId", typeof(long)); metadata.Columns.Add("SoDong", typeof(long));
        metadata.Columns.Add("MaNguoiDungMay", typeof(string)); metadata.Columns.Add("LoaiSuKien", typeof(string));
        foreach (var row in rows.Where(r => r.LineNumber > last))
        {
            var error = row.ErrorMessage;
            if (row.UserId is not { Length: > 0 and <= 6 } || row.ExpectedEmployee is not { Length: > 0 and <= 6 }
                || row.UserId.Any(c => c is < '!' or > '~') || row.ExpectedEmployee.Any(c => c is < '!' or > '~')
                || row.DeviceId is not > 0 || row.PunchTime is null || row.PunchTime.Value.Ticks % TimeSpan.TicksPerSecond != 0
                || row.EventCode is not ("I" or "O" or "U")) error ??= E.InvalidRow;
            // Public staging is exactly the supplied DDL: MaMay varchar(30), raw nvarchar(1000).
            table.Rows.Add(lease.Job.Info.JobId, row.LineNumber,
                error == null ? row.ExpectedEmployee : DBNull.Value,
                error == null ? row.DeviceId!.Value.ToString(CultureInfo.InvariantCulture) : DBNull.Value,
                error == null ? row.PunchTime : DBNull.Value,
                (object?)row.Raw?[..Math.Min(row.Raw.Length, 1000)] ?? DBNull.Value,
                (byte)(error == null ? 0 : 4), (object?)error ?? DBNull.Value);
            metadata.Rows.Add(lease.Job.Info.JobId, row.LineNumber,
                error == null ? row.UserId : DBNull.Value, error == null ? row.EventCode : DBNull.Value);
        }
        if (table.Rows.Count > 0)
        {
            await ValidatePartitionsAsync(lease, table, tx, ct);
            await BulkAsync(lease.Connection, tx, "dbo.ChamCongImportStaging", table, ct);
            await BulkAsync(lease.Connection, tx, "dbo.ChamCongImportStagingMetadata", metadata, ct);
            await using var validate = Query(lease.Connection, "ValidateBatch", tx, P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
            await validate.ExecuteNonQueryAsync(ct);
            await using var update = Query(lease.Connection, "ParseProgress", tx,
                P("@Last", SqlDbType.BigInt, rows.Max(r => r.LineNumber)), P("@Previous", SqlDbType.BigInt, last),
                P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
            if (Convert.ToInt32(await update.ExecuteScalarAsync(ct)) == 0) return false;
        }
        await tx.CommitAsync(ct);
        return true;
    }
    public async Task<bool> FinishParseAsync(ImportJobLease lease, CancellationToken ct)
    {
        await using var tx = (SqlTransaction)await lease.Connection.BeginTransactionAsync(ct);
        if (!await GuardAsync(lease, C.Processing, tx, ct)) return false;
        await using var command = Query(lease.Connection, "FinishParse", tx, P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
        await command.ExecuteNonQueryAsync(ct);
        if (!await CountersAsync(lease, tx, ct)) return false;
        await using var ready = Query(lease.Connection, "SetReady", tx, P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
        await ready.ExecuteNonQueryAsync(ct);
        await tx.CommitAsync(ct);
        return true;
    }
    private async Task<bool> CountersAsync(ImportJobLease lease, SqlTransaction tx, CancellationToken ct)
    {
        await using var command = Query(lease.Connection, "Counters", tx, P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
        return Convert.ToInt32(await command.ExecuteScalarAsync(ct)) == 1;
    }
    public async Task<int> ImportBatchAsync(ImportJobLease lease, CancellationToken ct)
    {
        await using var tx = (SqlTransaction)await lease.Connection.BeginTransactionAsync(ct);
        if (!await GuardAsync(lease, C.Importing, tx, ct)) return 0;
        await ValidatePartitionsAsync(lease, null, tx, ct);
        await using var command = Query(lease.Connection, "ImportBatch", tx, P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId),
            P("@Take", SqlDbType.Int, Settings.BatchSize), P("@Actor", SqlDbType.NVarChar, lease.Job.CreatedBy, 50),
            P("@Source", SqlDbType.VarChar, lease.Job.Source, 30), P("@SourceEvent", SqlDbType.VarChar, lease.Job.SourceEvent, 100));
        int count = Convert.ToInt32(await command.ExecuteScalarAsync(ct));
        await tx.CommitAsync(ct);
        return count;
    }
    public async Task FailAsync(ImportJobLease lease, string code, bool transient, CancellationToken ct)
    {
        int attempt = lease.Job.AttemptCount + 1;
        bool retry = transient && attempt < Settings.MaxAttempts;
        await using var tx = (SqlTransaction)await lease.Connection.BeginTransactionAsync(ct);
        if (!await GuardAsync(lease, lease.Job.Info.Status, tx, ct, lockJob: true)) return;
        await using var command = Query(lease.Connection, "Fail", tx,
            P("@Error", SqlDbType.NVarChar, code, 2000), P("@Delay", SqlDbType.Int, Math.Min(300, 1 << Math.Min(attempt, 8))),
            P("@Retry", SqlDbType.Bit, retry), P("@Id", SqlDbType.BigInt, lease.Job.Info.JobId));
        await command.ExecuteNonQueryAsync(ct);
        await tx.CommitAsync(ct);
    }
    private async Task BulkAsync(SqlConnection connection, SqlTransaction tx, string destination, DataTable table, CancellationToken ct)
    {
        using var bulk = new SqlBulkCopy(connection, SqlBulkCopyOptions.CheckConstraints, tx)
        { DestinationTableName = destination, BatchSize = Settings.BatchSize, BulkCopyTimeout = Settings.CommandTimeoutSeconds };
        foreach (DataColumn column in table.Columns) bulk.ColumnMappings.Add(column.ColumnName, column.ColumnName);
        await bulk.WriteToServerAsync(table, ct);
    }
    public async Task CleanupAsync(CancellationToken ct)
    {
        await using var connection = await OpenAsync(ct);
        var expired = new List<(long Id, string Key)>();
        await using (var select = Query(connection, "ExpiredFiles", null, P("@Days", SqlDbType.Int, Settings.RetentionDays)))
        await using (var reader = await select.ExecuteReaderAsync(ct))
            while (await reader.ReadAsync(ct)) expired.Add((reader.GetInt64(0), reader.GetString(1)));
        foreach (var file in expired)
        {
            await using var tx = (SqlTransaction)await connection.BeginTransactionAsync(ct);
            await using var guard = Command(connection, """
                SELECT COUNT(*) FROM dbo.ChamCongImportJob j WITH(UPDLOCK,HOLDLOCK)
                JOIN dbo.ChamCongImportJobMetadata m ON m.ImportJobId=j.Id
                WHERE j.Id=@Id AND j.TrangThai IN('COMPLETED','CANCELLED','FAILED') AND m.FileDeletedAt IS NULL
                AND j.CompletedAt<DATEADD(day,-@Days,SYSUTCDATETIME());
                """, tx, P("@Id", SqlDbType.BigInt, file.Id), P("@Days", SqlDbType.Int, Settings.RetentionDays));
            if (Convert.ToInt32(await guard.ExecuteScalarAsync(ct)) == 1)
            {
                storage.Delete(file.Key);
                await using var mark = Command(connection,
                    "UPDATE dbo.ChamCongImportJobMetadata SET FileDeletedAt=SYSUTCDATETIME() WHERE ImportJobId=@Id;", tx,
                    P("@Id", SqlDbType.BigInt, file.Id));
                await mark.ExecuteNonQueryAsync(ct);
            }
            await tx.CommitAsync(ct);
        }
    }
}
