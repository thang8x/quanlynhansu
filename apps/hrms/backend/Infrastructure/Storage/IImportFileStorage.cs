using HrmsApi.Dto.DongBoChamCong;

namespace HrmsApi.Infrastructure.Storage;

public interface IImportFileStorage
{
    Task<StoredAttendanceFile> SaveAsync(Stream source, string fileName, CancellationToken ct);
    Stream OpenRead(string key);
    void Delete(string key);
}
