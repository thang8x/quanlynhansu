using HrmsApi.Dto.DongBoChamCong;

namespace HrmsApi.Services.DongBoChamCong;

public interface IAttendanceDatParser
{
    // Stable, versioned identifier. Jobs cannot silently switch parser after a deployment.
    string Id { get; }
    ValueTask ValidateUploadAsync(Stream source, CancellationToken ct);
    IAsyncEnumerable<AttendanceDatRow> ReadAsync(Stream source, CancellationToken ct);
}

