using HrmsApi.Dto.ChucVu;

namespace HrmsApi.Repositories.ChucVu;

public interface IChucVuData
{
    public Task<List<ChucVuDto>> GetListAsync(string? keyword, string? maBoPhan);
    public Task<ChucVuDto?> GetDetailAsync(string maChucVu);
    public Task<int> InsertAsync(ChucVuInput input, IUnitOfWorks uow);
    public Task<int> UpdateAsync(ChucVuInput input, IUnitOfWorks uow);
    public Task<int> DeleteAsync(string maChucVu, IUnitOfWorks uow);
}
