using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BoPhan;
using HrmsApi.Services.BoPhan;

namespace HrmsApi.Controllers.BoPhan;

[ExtendObjectType(typeof(RootQueries))]
public class BoPhanQueries
{
    [Authorize]
    public Task<ActionResults<List<BoPhanDto>>> DanhSachBoPhan([Service] IBoPhanServices service, string? keyword = null)
    {
        return service.GetListAsync(keyword);
    }

    [Authorize]
    public Task<ActionResults<BoPhanDto>> ThongTinBoPhan(string maBoPhan, [Service] IBoPhanServices service)
    {
        return service.GetDetailAsync(maBoPhan);
    }
}
