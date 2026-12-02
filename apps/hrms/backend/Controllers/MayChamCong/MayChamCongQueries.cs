using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.MayChamCong;
using HrmsApi.Services.MayChamCong;
namespace HrmsApi.Controllers.MayChamCong;

[ExtendObjectType(typeof(RootQueries))]
public sealed class MayChamCongQueries
{
    [Authorize]
    public Task<ActionResults<List<MayChamCongDto>>> DanhSachMayChamCong([Service] IMayChamCongServices service,string? keyword=null,bool? isActive=null)=>service.GetAll(keyword,isActive);
    [Authorize]
    public Task<ActionResults<MayChamCongDto>> ChiTietMayChamCong(int maThietBi,[Service] IMayChamCongServices service)=>service.GetDetails(maThietBi);
}
