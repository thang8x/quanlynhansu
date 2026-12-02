using HrmsApi.Dto;
using HrmsApi.Dto.MasterCode;

namespace HrmsApi.Services.MasterCode;

public interface IMasterCodeServices
{
    public Task<ActionResults<List<MasterCodeDto>>> GetListAsync(string phanLoai, string? keyword);
    public Task<ActionResults<MasterCodeDto>> GetDetailAsync(string maKey);
    public Task<ActionResults<MasterCodeDto>> CreateAsync(MasterCodeInput input);
    public Task<ActionResults<MasterCodeDto>> UpdateAsync(MasterCodeInput input);
    public Task<ActionResults<bool>> DeleteAsync(string maKey);
}
