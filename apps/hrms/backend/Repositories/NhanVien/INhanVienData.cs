using HrmsApi.Dto.NhanVien;

namespace HrmsApi.Repositories.NhanVien;

public interface INhanVienData
{
    public Task<HrmsApi.Dto.TuyenDung.TuyenDungDto?> GetRecruitmentAsync(long id, IUnitOfWorks uow);
    public Task<bool> ExistsAsync(string code, IUnitOfWorks uow);
    public Task<string?> InsertJobAsync(string code, string department, string position, DateTime appointmentDate,
        string? manager, string user, IUnitOfWorks uow);
    public Task<List<NhanVienDto>> GetListAsync(string? keyword, string? maBoPhan = null);
    public Task<NhanVienDto?> GetDetailAsync(string maNhanVien);
    public Task<string?> GenerateCodeAsync(IUnitOfWorks? uow = null);
    public Task<int> ValidateMasterCodeAsync(NhanVienCreateInput input, IUnitOfWorks uow);
    public Task<string?> InsertAsync(string maNhanVien, NhanVienCreateInput input, string userName, IUnitOfWorks uow);
    public Task SaveRelatedAsync(string maNhanVien, NhanVienCreateInput input, string userName, IUnitOfWorks uow);
    public Task<List<NhanVienQuanHeDto>> GetQuanHeAsync(string maNhanVien);
    public Task<List<NhanVienQuaTrinhDaoTaoDto>> GetQuaTrinhDaoTaoAsync(string maNhanVien);
    public Task<List<NhanVienKinhNghiemDto>> GetKinhNghiemAsync(string maNhanVien);
    public Task DeleteAllRelatedAsync(string maNhanVien, IUnitOfWorks uow);
    public Task<int> UpdateAsync(NhanVienUpdateInput input, string userName, IUnitOfWorks uow);
    public Task<int> DeleteAsync(string maNhanVien, IUnitOfWorks uow);
}
