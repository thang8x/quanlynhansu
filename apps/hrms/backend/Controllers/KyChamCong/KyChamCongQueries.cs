using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.KyChamCong;
using HrmsApi.Services.KyChamCong;
namespace HrmsApi.Controllers.KyChamCong;

[ExtendObjectType(typeof(RootQueries))]
public sealed class KyChamCongQueries
{
    [Authorize]
    public Task<ActionResults<List<KyChamCongDto>>> DanhSachKyChamCong([Service] IKyChamCongServices service,short? nam=null,byte? thang=null,string? trangThai=null) => service.GetListAsync(nam,thang,trangThai);
    [Authorize]
    public Task<ActionResults<KyChamCongDto>> ThongTinKyChamCong(long id,[Service] IKyChamCongServices service) => service.GetDetailAsync(id);
}
