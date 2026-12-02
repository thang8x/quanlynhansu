using HrmsApi.Dto;
using HrmsApi.Dto.KyChamCong;
namespace HrmsApi.Services.KyChamCong;

public interface IKyChamCongServices
{
    Task<ActionResults<List<KyChamCongDto>>> GetListAsync(short? nam, byte? thang, string? trangThai);
    Task<ActionResults<KyChamCongDto>> GetDetailAsync(long id);
    Task<ActionResults<KyChamCongDto>> CreateAsync(KyChamCongInput input);
    Task<ActionResults<KyChamCongDto>> UpdateAsync(long id, KyChamCongInput input);
    Task<ActionResults<bool>> DeleteAsync(long id);
    Task<ActionResults<KyChamCongDto>> ChotCongAsync(long id);
    Task<ActionResults<KyChamCongDto>> KhoaCongAsync(long id);
}
