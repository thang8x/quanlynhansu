using HrmsApi.Dto.DongBoChamCong;
namespace HrmsApi.Services.DongBoChamCong;

public interface IAttendanceImportService
{
    Task<ImportJobDto> UploadAsync(Stream source, string fileName, string actor, string correlation, CancellationToken ct);
    Task<ImportJobDto> GetAsync(long id, string actor, CancellationToken ct);
    Task<AttendanceImportPage> PreviewAsync(long id, string actor, int page, int pageSize, string status, CancellationToken ct);
    Task<ImportJobDto> ConfirmAsync(long id, string actor, CancellationToken ct);
    Task<ImportJobDto> CancelAsync(long id, string actor, CancellationToken ct);
    Task<ImportJobDto> RetryAsync(long id, string actor, CancellationToken ct);
}
