using HrmsApi.Dto.DiMuonVeSom;

namespace HrmsApi.Repositories.DiMuonVeSom;

public interface IDiMuonVeSomData
{
    Task<DiMuonVeSomPage> GetPageAsync(DiMuonVeSomFilter filter, int pageIndex, int pageSize, CancellationToken cancellationToken);
    Task<List<DiMuonVeSomDto>> GetExportRowsAsync(DiMuonVeSomFilter filter, int limit, CancellationToken cancellationToken);
}
