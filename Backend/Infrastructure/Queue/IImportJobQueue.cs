using HrmsApi.Dto.DongBoChamCong;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Infrastructure.Queue;

// SQL job rows are the durable queue. A session application lock is the execution lease;
// it survives long batches and is released by SQL Server on connection loss/process crash.
public interface IImportJobQueue
{
    Task<ImportJobLease?> TryClaimAsync(CancellationToken ct);
}

public sealed class ImportJobLease(SqlConnection connection, AttendanceImportJob job) : IAsyncDisposable
{
    public SqlConnection Connection { get; } = connection;
    public AttendanceImportJob Job { get; } = job;
    public async ValueTask DisposeAsync()
    {
        try
        {
            if (Connection.State == System.Data.ConnectionState.Open)
                await HrmsApi.Repositories.DongBoChamCong.AttendanceImportRepository.ReleaseAsync(Connection, Job.Info.JobId, CancellationToken.None);
        }
        catch { SqlConnection.ClearPool(Connection); }
        finally { await Connection.DisposeAsync(); }
    }
}
