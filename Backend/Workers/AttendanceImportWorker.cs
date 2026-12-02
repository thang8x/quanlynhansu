using System.Text;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Infrastructure.Queue;
using HrmsApi.Infrastructure.Storage;
using HrmsApi.Repositories.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Options;
using C = HrmsApi.Constants.AttendanceImportV2Constants;
using E = HrmsApi.Constants.ErrorMessagesCode.AttendanceImport;

namespace HrmsApi.Workers;

public sealed class AttendanceImportWorker(IServiceScopeFactory scopes, IOptions<AttendanceImportV2Options> options,
    ILogger<AttendanceImportWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        DateTime nextCleanup = DateTime.UtcNow;
        while (!stoppingToken.IsCancellationRequested)
        {
            bool worked = false;
            try
            {
                if (options.Value.WorkerEnabled)
                {
                    using var scope = scopes.CreateScope();
                    var repository = scope.ServiceProvider.GetRequiredService<IAttendanceImportRepository>();
                    await using var lease = await repository.TryClaimAsync(stoppingToken);
                    if (lease != null)
                    {
                        worked = true;
                        await ProcessAsync(repository, lease, scope.ServiceProvider.GetRequiredService<IAttendanceDatParser>(),
                            scope.ServiceProvider.GetRequiredService<IImportFileStorage>(), stoppingToken);
                    }
                    if (DateTime.UtcNow >= nextCleanup)
                    {
                        await repository.CleanupAsync(stoppingToken);
                        nextCleanup = DateTime.UtcNow.AddHours(1);
                    }
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex)
            {
                logger.LogError("Attendance import queue unavailable ({ErrorType})", ex.GetType().Name);
            }
            if (!worked) await Task.Delay(TimeSpan.FromSeconds(options.Value.PollSeconds), stoppingToken);
        }
    }
    public async Task ProcessAsync(IAttendanceImportRepository repository, ImportJobLease lease, IAttendanceDatParser parser,
        IImportFileStorage storage, CancellationToken ct)
    {
        long id = lease.Job.Info.JobId;
        try
        {
            await repository.ValidateRawSchemaAsync(lease, ct);
            if (lease.Job.Info.Status == C.Processing)
            {
                if (parser.Id != lease.Job.ParserId) throw new AttendanceImportException(422, E.ParserRequired);
                await using var file = storage.OpenRead(lease.Job.StorageKey);
                var batch = new List<AttendanceDatRow>(options.Value.BatchSize);
                long previous = 0;
                await foreach (var row in parser.ReadAsync(file, ct).WithCancellation(ct))
                {
                    if (row.LineNumber <= previous) throw new AttendanceImportException(422, E.InvalidRow);
                    previous = row.LineNumber;
                    if (row.LineNumber <= lease.Job.Info.LastProcessedLine) continue;
                    batch.Add(row);
                    if (batch.Count >= options.Value.BatchSize)
                    {
                        if (!await repository.StageAsync(lease, batch, ct)) return;
                        batch.Clear();
                    }
                }
                if (batch.Count > 0 && !await repository.StageAsync(lease, batch, ct)) return;
                if (!await repository.FinishParseAsync(lease, ct)) return;
                logger.LogInformation("Attendance import {JobId} preview ready", id);
            }
            else if (lease.Job.Info.Status == C.Importing)
            {
                while (await repository.ImportBatchAsync(lease, ct) > 0) ct.ThrowIfCancellationRequested();
                logger.LogInformation("Attendance import {JobId} completed", id);
            }
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            // Durable phase/checkpoints are left intact. A new worker can resume after shutdown.
            throw;
        }
        catch (Exception ex)
        {
            bool transient = ex is SqlException sql && SqlErrorNumbers.IsTransient(sql.Number)
                || ex is TimeoutException;
            string code = ex switch
            {
                AttendanceImportException known => known.Message,
                DecoderFallbackException => E.InvalidFile,
                _ => E.ProcessingFailed
            };
            logger.LogWarning("Attendance import {JobId} failed ({ErrorType}); retry={Retry}", id, ex.GetType().Name, transient);
            await repository.FailAsync(lease, code, transient, ct);
        }
    }
}
