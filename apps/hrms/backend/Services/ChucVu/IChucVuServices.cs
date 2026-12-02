using HrmsApi.Dto;
using HrmsApi.Dto.ChucVu;

namespace HrmsApi.Services.ChucVu;

public interface IChucVuServices
{
    public Task<ActionResults<List<ChucVuDto>>> GetListAsync(string? keyword, string? maBoPhan = null);
    public Task<ActionResults<ChucVuDto>> GetDetailAsync(string maChucVu);
    public Task<ActionResults<ChucVuDto>> CreateAsync(ChucVuInput input);
    public Task<ActionResults<ChucVuDto>> UpdateAsync(ChucVuInput input);
    public Task<ActionResults<bool>> DeleteAsync(string maChucVu);
}
