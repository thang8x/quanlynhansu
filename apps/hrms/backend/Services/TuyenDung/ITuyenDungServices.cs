using HrmsApi.Dto;
using HrmsApi.Dto.TuyenDung;

namespace HrmsApi.Services.TuyenDung;

public interface ITuyenDungServices
{
    public Task<ActionResults<TuyenDungDto>> GetNhanSuNhanViecDetailAsync(long id);
    public Task<ActionResults<List<TuyenDungDto>>> GetNhanSuNhanViecAsync(string? keyword);
    public Task<ActionResults<List<TuyenDungDto>>> GetListAsync(string? keyword);
    public Task<ActionResults<TuyenDungDto>> GetDetailAsync(long id);
    public Task<ActionResults<long>> CreateAsync(TuyenDungCreateInput input);
    public Task<ActionResults<long>> UpdateAsync(TuyenDungUpdateInput input);
    public Task<ActionResults<bool>> DeleteAsync(long id);
    public Task<ActionResults<long>> UpdateStatusAsync(UpdateTuyenDungStatusInput input);
    public Task<ActionResults<long>> ConfirmNhanViecAsync(ConfirmNhanViecInput input);
    public Task<ActionResults<NhanVienSourceDetail>> GetForNhanVienAsync(long id);
    public Task<ActionResults<HopDongSourceDetail>> GetForHopDongAsync(long id);
}
