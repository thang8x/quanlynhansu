using HrmsApi.Dto.DiMuonVeSom;

namespace HrmsApi.Services.DiMuonVeSom;

public sealed record DiMuonVeSomFile(byte[] Content, string FileName, string ContentType);

public interface IDiMuonVeSomService
{
    Task<DiMuonVeSomPage> GetPageAsync(DiMuonVeSomInput input, CancellationToken cancellationToken = default);
    Task<DiMuonVeSomFile> ExportPdfAsync(DiMuonVeSomFilter filter, CancellationToken cancellationToken = default);
    Task<DiMuonVeSomFile> ExportExcelAsync(DiMuonVeSomFilter filter, CancellationToken cancellationToken = default);
}
