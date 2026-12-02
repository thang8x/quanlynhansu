using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.NgayLe;
using HrmsApi.Services.NgayLe;
namespace HrmsApi.Controllers.NgayLe;

[ExtendObjectType(typeof(RootQueries))]
public sealed class NgayLeQueries
{
    [Authorize]
    public Task<ActionResults<List<NgayLeDto>>> DanhSachNgayLe([Service] INgayLeServices service, short? nam=null, string? loaiNgayLe=null, bool? trangThai=null, string? keyword=null) => service.GetListAsync(nam,loaiNgayLe,trangThai,keyword);
    [Authorize]
    public Task<ActionResults<NgayLeDto>> ThongTinNgayLe(long id,[Service] INgayLeServices service) => service.GetDetailAsync(id);
}
