using HrmsApi.Dto.QuyetDinhNhanSu;
namespace HrmsApi.Repositories.QuyetDinhNhanSu;

public interface IQuyetDinhData
{
    Task<List<DecisionSalaryComponent>> SalaryComponentsAsync();
    Task<List<QuyetDinhSalaryDto>> SalarySnapshotAsync(string employee, DateTime date);
    Task<QuyetDinhPage> GetPageAsync(string? keyword, string? trangThai, int pageIndex, int pageSize);
    Task<QuyetDinhDto?> GetAsync(long id, IUnitOfWorks? uow = null, bool locked = false);
    Task<long> InsertAsync(QuyetDinhSaveInput input, string user, IUnitOfWorks uow);
    Task UpdateAsync(QuyetDinhUpdateInput input, string user, IUnitOfWorks uow);
    Task SaveChildrenAsync(long id, QuyetDinhSaveInput input, string user, IUnitOfWorks uow);
    Task ChangeStatusAsync(QuyetDinhStatusInput input, string user, IUnitOfWorks uow);
}
