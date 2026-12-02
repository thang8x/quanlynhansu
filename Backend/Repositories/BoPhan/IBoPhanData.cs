using HrmsApi.Dto.BoPhan;

namespace HrmsApi.Repositories.BoPhan;

public interface IBoPhanData
{
    public Task<List<BoPhanDto>> GetListAsync(string? keyword);
    public Task<BoPhanDto?> GetDetailAsync(string maBoPhan);
    public Task<int> InsertAsync(BoPhanInput input, IUnitOfWorks uow);
    public Task<int> UpdateAsync(BoPhanInput input, IUnitOfWorks uow);
    public Task<int> DeleteAsync(string maBoPhan, IUnitOfWorks uow);
}
