using HrmsApi.Dto.TuyenDung;

namespace HrmsApi.Repositories.TuyenDung;

public interface ITuyenDungData
{
    public Task<TuyenDungDto?> GetNhanSuNhanViecDetailAsync(long id);
    public Task<List<TuyenDungDto>> GetNhanSuNhanViecAsync(string? keyword);
    public Task<List<TuyenDungDto>> GetListAsync(string? keyword);
    public Task<TuyenDungDto?> GetDetailAsync(long id);
    public Task<int> ValidateDanhMucAsync(TuyenDungCreateInput input, IUnitOfWorks uow);
    public Task<long> InsertAsync(TuyenDungCreateInput input, string userName, IUnitOfWorks uow);
    public Task<int> UpdateAsync(TuyenDungUpdateInput input, string userName, IUnitOfWorks uow);
    public Task<int> DeleteAsync(long id, IUnitOfWorks uow);
    public Task<string?> GetStatusAsync(long id, IUnitOfWorks uow);
    public Task<int> UpdateStatusAsync(long id, string currentStatus, string nextStatus, bool tiepNhan, string userName, IUnitOfWorks uow);
    public Task<int> ConfirmNhanViecAsync(long id, DateTime ngayBatDauLamViec, string userName, IUnitOfWorks uow);
    public Task<NhanVienSourceDetail?> GetForNhanVienAsync(long id);
    public Task<HopDongSourceDetail?> GetForHopDongAsync(long id);
}
