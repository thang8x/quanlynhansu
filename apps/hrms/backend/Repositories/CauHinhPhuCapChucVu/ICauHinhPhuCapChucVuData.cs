using HrmsApi.Dto.CauHinhPhuCapChucVu;

namespace HrmsApi.Repositories.CauHinhPhuCapChucVu;

public interface ICauHinhPhuCapChucVuData
{
    Task<List<CauHinhPhuCapChucVuDto>> GetListAsync(string? keyword);
    Task<CauHinhPhuCapChucVuDto?> GetDetailAsync(long id);
    Task<List<CauHinhPhuCapChucVuDto>> GetByDepartmentAsync(string maBoPhan);
    Task<List<CauHinhPhuCapChucVuDto>> GetByPositionAsync(string maChucVu);
    Task<List<CauHinhPhuCapChucVuDto>> ApplyHopDongAsync(string maBoPhan, string maChucVu, DateTime ngayApDung);
    Task<long> InsertAsync(CauHinhPhuCapChucVuInput input, string user, IUnitOfWorks uow);
    Task<int> UpdateAsync(CauHinhPhuCapChucVuInput input, string user, IUnitOfWorks uow);
    Task<int> DeleteAsync(long id, IUnitOfWorks uow);
}
