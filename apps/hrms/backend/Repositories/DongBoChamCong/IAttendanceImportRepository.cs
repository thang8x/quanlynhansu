using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Infrastructure.Queue;

namespace HrmsApi.Repositories.DongBoChamCong;

public interface IAttendanceImportRepository : IImportJobQueue
{
    Task<long> CreateAsync(StoredAttendanceFile file, string actor, string parserId, string correlation, CancellationToken ct);
    Task<ImportJobDto?> GetAsync(long id, string actor, CancellationToken ct);
    Task<AttendanceImportPage> PreviewAsync(long id, int page, int pageSize, byte? status, CancellationToken ct);
    Task<bool> TransitionAsync(long id, string actor, string next, CancellationToken ct);
    Task ValidateRawSchemaAsync(ImportJobLease lease, CancellationToken ct);
    Task<bool> StageAsync(ImportJobLease lease, IReadOnlyList<AttendanceDatRow> rows, CancellationToken ct);
    Task<bool> FinishParseAsync(ImportJobLease lease, CancellationToken ct);
    Task<int> ImportBatchAsync(ImportJobLease lease, CancellationToken ct);
    Task FailAsync(ImportJobLease lease, string code, bool transient, CancellationToken ct);
    Task CleanupAsync(CancellationToken ct);
}
