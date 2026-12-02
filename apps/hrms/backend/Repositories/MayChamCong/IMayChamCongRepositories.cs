using HrmsApi.Dto.MayChamCong;
namespace HrmsApi.Repositories.MayChamCong;

public interface IMayChamCongRepositories
{
    Task<List<MayChamCongDto>> GetAll(IUnitOfWorks uow, string? keyword=null, bool? isActive=null);
    Task<MayChamCongDto?> GetDetails(int maMayChamCongId, IUnitOfWorks uow);
    Task<MayChamCongDto?> TaoMayChamCongMoi(TaoMayChamCongDto input, DateTime createdAt, IUnitOfWorks uow);
    Task<MayChamCongDto?> CapNhatMayChamCong(CapNhatMayChamCongDto input, IUnitOfWorks uow);
    Task<MayChamCongDto?> DisableMayChamCong(int maThietBi, IUnitOfWorks uow);
}
