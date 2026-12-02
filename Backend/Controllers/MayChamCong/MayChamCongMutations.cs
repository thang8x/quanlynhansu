using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.MayChamCong;
using HrmsApi.Services.MayChamCong;
namespace HrmsApi.Controllers.MayChamCong;

[ExtendObjectType(typeof(RootMutations))]
public sealed class MayChamCongMutations
{
    [Authorize]
    public Task<ActionResults<MayChamCongDto>> TaoMayChamCongMoi(TaoMayChamCongDto input,[Service] IMayChamCongServices service)=>service.TaoMayChamCongMoi(input);
    [Authorize]
    public Task<ActionResults<MayChamCongDto>> CapNhatMayChamCong(CapNhatMayChamCongDto input,[Service] IMayChamCongServices service)=>service.CapNhatMayChamCong(input);
    [Authorize]
    public Task<ActionResults<bool>> DisableMayChamCong(DisableMayChamCongDto input,[Service] IMayChamCongServices service)=>service.DisableMayChamCong(input);
}
