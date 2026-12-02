using HrmsApi.Dto.DanhMucPhuCap;

namespace HrmsApi.Repositories.DanhMucPhuCap;

public interface IDanhMucPhuCapData
{
    public Task<List<DanhMucPhuCapDto>> GetListAsync(string? keyword);
    public Task<DanhMucPhuCapDto?> GetDetailAsync(string maPhuCap);
    public Task<int> InsertAsync(DanhMucPhuCapInput input, IUnitOfWorks uow);
    public Task<int> UpdateAsync(DanhMucPhuCapInput input, IUnitOfWorks uow);
    public Task<int> DeleteAsync(string maPhuCap, IUnitOfWorks uow);
}
