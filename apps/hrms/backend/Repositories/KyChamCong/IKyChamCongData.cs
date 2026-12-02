using HrmsApi.Dto.KyChamCong;
namespace HrmsApi.Repositories.KyChamCong;

public interface IKyChamCongData
{
    Task<List<KyChamCongDto>> GetListAsync(short? nam, byte? thang, string? trangThai);
    Task<KyChamCongDto?> GetDetailAsync(long id, IUnitOfWorks? uow=null);
    Task<bool> ExistsAsync(string maKy, short nam, byte thang, long? exceptId, IUnitOfWorks uow);
    Task<bool> EnsureMonthBoundariesAsync(DateTime tuThang, DateTime denThang, IUnitOfWorks uow);
    Task<KyChamCongDto?> InsertAsync(KyChamCongDto row, IUnitOfWorks uow);
    Task<KyChamCongDto?> UpdateAsync(KyChamCongDto row, string expectedStatus, IUnitOfWorks uow);
    Task<int> DeleteAsync(long id, string expectedStatus, IUnitOfWorks uow);
}
