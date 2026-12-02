using HrmsApi.Dto.MasterCode;

namespace HrmsApi.Repositories.MasterCode;

public interface IMasterCodeData
{
    public Task<List<MasterCodeDto>> GetListAsync(string phanLoai, string? keyword);
    public Task<MasterCodeDto?> GetDetailAsync(string maKey);
    public Task<int> InsertAsync(MasterCodeInput input, IUnitOfWorks uow);
    public Task<int> UpdateAsync(MasterCodeInput input, IUnitOfWorks uow);
    public Task<int> DeleteAsync(string maKey, IUnitOfWorks uow);
}
