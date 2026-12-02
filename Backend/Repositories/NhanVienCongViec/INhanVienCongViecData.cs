using HrmsApi.Dto.NhanVienCongViec;
namespace HrmsApi.Repositories.NhanVienCongViec;

public interface INhanVienCongViecData
{
    Task<List<NhanVienCongViecDto>> GetListAsync(string? maNhanVien, bool? isActive);
    Task<NhanVienCongViecDto?> GetDetailAsync(long id);
    Task<NhanVienCongViecDto?> InsertAsync(NhanVienCongViecInput input, string userName, IUnitOfWorks uow);
    Task<NhanVienCongViecDto?> UpdateAsync(long id, NhanVienCongViecInput input, string userName, IUnitOfWorks uow);
    Task<int> DeleteAsync(long id, IUnitOfWorks uow);
}
