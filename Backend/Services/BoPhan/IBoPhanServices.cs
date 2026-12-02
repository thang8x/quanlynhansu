using HrmsApi.Dto;
using HrmsApi.Dto.BoPhan;

namespace HrmsApi.Services.BoPhan;

public interface IBoPhanServices
{
    public Task<ActionResults<List<BoPhanDto>>> GetListAsync(string? keyword);
    public Task<ActionResults<BoPhanDto>> GetDetailAsync(string maBoPhan);
    public Task<ActionResults<BoPhanDto>> CreateAsync(BoPhanInput input);
    public Task<ActionResults<BoPhanDto>> UpdateAsync(BoPhanInput input);
    public Task<ActionResults<bool>> DeleteAsync(string maBoPhan);
}
