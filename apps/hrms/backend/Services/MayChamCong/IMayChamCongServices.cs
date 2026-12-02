using HrmsApi.Dto;
using HrmsApi.Dto.MayChamCong;
namespace HrmsApi.Services.MayChamCong;

public interface IMayChamCongServices
{
    Task<ActionResults<List<MayChamCongDto>>> GetAll(string? keyword=null,bool? isActive=null);
    Task<ActionResults<MayChamCongDto>> GetDetails(int maThietBi);
    Task<ActionResults<MayChamCongDto>> TaoMayChamCongMoi(TaoMayChamCongDto input);
    Task<ActionResults<MayChamCongDto>> CapNhatMayChamCong(CapNhatMayChamCongDto input);
    Task<ActionResults<bool>> DisableMayChamCong(DisableMayChamCongDto input);
}
