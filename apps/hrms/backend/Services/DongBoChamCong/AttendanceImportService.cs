using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Infrastructure.Storage;
using HrmsApi.Repositories.DongBoChamCong;
using Microsoft.Extensions.Options;
using C = HrmsApi.Constants.AttendanceImportV2Constants;
using E = HrmsApi.Constants.ErrorMessagesCode.AttendanceImport;

namespace HrmsApi.Services.DongBoChamCong;

public sealed class AttendanceImportService(IAttendanceImportRepository repository, IImportFileStorage storage,
    IAttendanceDatParser parser, IOptions<AttendanceImportV2Options> options) : IAttendanceImportService
{
    public async Task<ImportJobDto> UploadAsync(Stream source, string fileName, string actor, string correlation, CancellationToken ct)
    {
        var file = await storage.SaveAsync(source, fileName, ct);
        try
        {
            await using var stream = storage.OpenRead(file.Key);
            await parser.ValidateUploadAsync(stream, ct);
        }
        catch { storage.Delete(file.Key); throw; }
        // Creating the row IS enqueueing. On an ambiguous SQL commit keep the file for recovery.
        try
        {
            long id = await repository.CreateAsync(file, actor, parser.Id, correlation, ct);
            return new() { JobId = id, Status = C.Uploaded, FileName = file.Name };
        }
        catch (AttendanceImportException ex) when (ex.Message == E.ImportSchemaRequired)
        {
            // Schema preflight failed before any INSERT; this file cannot belong to a committed job.
            storage.Delete(file.Key);
            throw;
        }
    }
    public async Task<ImportJobDto> GetAsync(long id, string actor, CancellationToken ct) =>
        id > 0 ? await repository.GetAsync(id, actor, ct) ?? throw new AttendanceImportException(404, E.NotFound)
            : throw new AttendanceImportException(404, E.NotFound);

    public async Task<AttendanceImportPage> PreviewAsync(long id, string actor, int page, int pageSize, string status, CancellationToken ct)
    {
        await GetAsync(id, actor, ct);
        if (page < 1 || pageSize < 1 || pageSize > options.Value.MaxPageSize)
            throw new AttendanceImportException(400, E.InvalidPage);
        byte? filter = status switch
        {
            "ALL" => null, "VALID" => 1, "DUPLICATE_FILE" => 2, "ALREADY_EXISTS" => 3,
            "INVALID" => 4, "IMPORTED" => 5, _ => throw new AttendanceImportException(400, E.InvalidPage)
        };
        return await repository.PreviewAsync(id, page, pageSize, filter, ct);
    }
    public async Task<ImportJobDto> ConfirmAsync(long id, string actor, CancellationToken ct)
    {
        var job = await GetAsync(id, actor, ct);
        if (job.Status is C.Importing or C.Completed) return job;
        if (job.Status != C.Ready) throw new AttendanceImportException(409, E.Conflict);
        if (!options.Value.RawSchemaVerified || string.IsNullOrWhiteSpace(options.Value.Source) || string.IsNullOrWhiteSpace(options.Value.SourceEvent)) throw new AttendanceImportException(409, E.SchemaRequired);
        bool changed = await repository.TransitionAsync(id, actor, C.Importing, ct);
        job = await GetAsync(id, actor, ct);
        if (!changed && job.Status is not (C.Importing or C.Completed)) throw new AttendanceImportException(409, E.Conflict);
        return job;
    }
    public async Task<ImportJobDto> CancelAsync(long id, string actor, CancellationToken ct)
    {
        var job = await GetAsync(id, actor, ct);
        if (job.Status == C.Cancelled) return job;
        if (!await repository.TransitionAsync(id, actor, C.Cancelled, ct)) throw new AttendanceImportException(409, E.Conflict);
        return await GetAsync(id, actor, ct);
    }
    public async Task<ImportJobDto> RetryAsync(long id, string actor, CancellationToken ct)
    {
        var job = await GetAsync(id, actor, ct);
        if (job.Status != C.Failed) throw new AttendanceImportException(409, E.Conflict);
        // SQL permits only the matching phase (ConfirmedAt decides parse versus import).
        if (!await repository.TransitionAsync(id, actor, C.Uploaded, ct)
            && !await repository.TransitionAsync(id, actor, C.Importing, ct))
            throw new AttendanceImportException(409, E.Conflict);
        return await GetAsync(id, actor, ct);
    }
}
