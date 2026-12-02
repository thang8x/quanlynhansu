using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Dto.TuyenDung;

namespace HrmsApi.Repositories.HopDongLaoDong;

public interface IHopDongLaoDongData
{
    public Task<int> GetMaxContractNumberAsync(string contractType, string prefix, string yearSuffix);
    public Task<HopDongPage> GetListAsync(DanhSachHopDongInput input);
    Task<NhanVienHopDongPage> GetEmployeeListAsync(DanhSachHopDongInput input);
    Task<HopDongPage> GetEmployeeContractsAsync(string maNhanVien, int pageIndex, int pageSize);
    Task<HopDongStatistics> GetStatisticsAsync();
    public Task<List<HopDongDto>> GetHistoryAsync(string maNhanVien);
    public Task<HopDongDetailDto?> GetDetailAsync(string id, IUnitOfWorks? uow = null);
    public Task<List<HopDongDto>> GetExpiringAsync();
    public Task<string?> ValidateAsync(HopDongFields input, string employee, string activeStatus, IUnitOfWorks uow);
    public Task<long> GetMaxContractIdAsync(string year, IUnitOfWorks uow);
    public Task<string?> InsertAsync(string id, HopDongFields input, string employee, string user, IUnitOfWorks uow);
    public Task<int> InsertAllowancesAsync(string id, IReadOnlyCollection<CreateHopDongPhuCapInput> inputs, string user, IUnitOfWorks uow);
    public Task<int> UpdateAsync(UpdateHopDongInput input, string user, IUnitOfWorks uow);
    public Task<int> ReplaceAllowancesAsync(string id, IUnitOfWorks uow);
    public Task<int> ExpireAsync(IUnitOfWorks uow);
    public Task<int> ChangeStatusAsync(ChuyenTrangThaiHopDongInput input, string current, string user, string? approver, IUnitOfWorks uow);
    public Task<TuyenDungDto?> GetReceptionAsync(long id, IUnitOfWorks uow);
    public Task<bool> EmployeeExistsAsync(string employee, IUnitOfWorks uow);
    public Task<int> LinkReceptionAsync(long id, string employee, string user, IUnitOfWorks uow);
    public Task<string?> InsertEmployeeJobAsync(string employee, string department, string position,
        DateTime appointmentDate, string manager, string user, IUnitOfWorks uow);
}
