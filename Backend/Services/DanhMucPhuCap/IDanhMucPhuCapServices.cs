using HrmsApi.Dto;
using HrmsApi.Dto.DanhMucPhuCap;

namespace HrmsApi.Services.DanhMucPhuCap;

public interface IDanhMucPhuCapServices
{
    public Task<ActionResults<List<DanhMucPhuCapDto>>> GetListAsync(string? keyword);
    public Task<ActionResults<DanhMucPhuCapDto>> GetDetailAsync(string maPhuCap);
    public Task<ActionResults<DanhMucPhuCapDto>> CreateAsync(DanhMucPhuCapInput input);
    public Task<ActionResults<DanhMucPhuCapDto>> UpdateAsync(DanhMucPhuCapInput input);
    public Task<ActionResults<bool>> DeleteAsync(string maPhuCap);
}
