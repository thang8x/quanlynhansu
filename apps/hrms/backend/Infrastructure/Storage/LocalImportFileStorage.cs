using Path = System.IO.Path;
using System.Security.Cryptography;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using Microsoft.Extensions.Options;

namespace HrmsApi.Infrastructure.Storage;

public sealed class LocalImportFileStorage(IOptions<AttendanceImportV2Options> options, IHostEnvironment environment) : IImportFileStorage
{
    private string Root => Path.GetFullPath(options.Value.StorageRoot, environment.ContentRootPath);
    private string Resolve(string key)
    {
        if (!Guid.TryParseExact(key, "N", out _)) throw new InvalidOperationException("Invalid storage key.");
        return Path.Combine(Root, key + ".dat");
    }
    public Stream OpenRead(string key) => new FileStream(Resolve(key), FileMode.Open, FileAccess.Read, FileShare.Read,
        81920, FileOptions.Asynchronous | FileOptions.SequentialScan);
    public void Delete(string key) => File.Delete(Resolve(key));

    public async Task<StoredAttendanceFile> SaveAsync(Stream source, string fileName, CancellationToken ct)
    {
        var name = Path.GetFileName(fileName.Replace('\\', '/'));
        if (name.Length is 0 or > 255 || !string.Equals(Path.GetExtension(name), ".dat", StringComparison.OrdinalIgnoreCase))
            throw new AttendanceImportException(400, ErrorMessagesCode.AttendanceImport.InvalidFile);
        Directory.CreateDirectory(Root);
        var key = Guid.NewGuid().ToString("N");
        var path = Resolve(key);
        try
        {
            await using var target = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None,
                81920, FileOptions.Asynchronous | FileOptions.SequentialScan);
            using var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            var buffer = new byte[81920];
            long size = 0;
            int count;
            while ((count = await source.ReadAsync(buffer, ct)) > 0)
            {
                size += count;
                if (size > options.Value.MaxFileBytes)
                    throw new AttendanceImportException(413, ErrorMessagesCode.AttendanceImport.TooLarge);
                hash.AppendData(buffer, 0, count);
                await target.WriteAsync(buffer.AsMemory(0, count), ct);
            }
            if (size == 0) throw new AttendanceImportException(400, ErrorMessagesCode.AttendanceImport.InvalidFile);
            await target.FlushAsync(ct);
            return new(key, name, size, Convert.ToHexString(hash.GetHashAndReset()));
        }
        catch
        {
            File.Delete(path);
            throw;
        }
    }
}
