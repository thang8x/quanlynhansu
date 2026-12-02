using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.ChucVu;
using HrmsApi.Services.ChucVu;

namespace HrmsApi.Controllers.ChucVu;

[ExtendObjectType(typeof(RootQueries))]
public class ChucVuQueries
{
    [Authorize]
    public Task<ActionResults<List<ChucVuDto>>> DanhSachChucVu(
        [Service] IChucVuServices service, string? keyword = null, string? maBoPhan = null)
    {
        return service.GetListAsync(keyword, maBoPhan);
    }

    [Authorize]
    public Task<ActionResults<ChucVuDto>> ThongTinChucVu(string maChucVu, [Service] IChucVuServices service)
    {
        return service.GetDetailAsync(maChucVu);
    }
}
