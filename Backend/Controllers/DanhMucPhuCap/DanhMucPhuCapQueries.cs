using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.DanhMucPhuCap;
using HrmsApi.Services.DanhMucPhuCap;

namespace HrmsApi.Controllers.DanhMucPhuCap;

[ExtendObjectType(typeof(RootQueries))]
public class DanhMucPhuCapQueries
{
    [Authorize]
    public Task<ActionResults<List<DanhMucPhuCapDto>>> DanhSachDanhMucPhuCap([Service] IDanhMucPhuCapServices service, string? keyword = null)
    {
        return service.GetListAsync(keyword);
    }

    [Authorize]
    public Task<ActionResults<DanhMucPhuCapDto>> ThongTinDanhMucPhuCap(string maPhuCap, [Service] IDanhMucPhuCapServices service)
    {
        return service.GetDetailAsync(maPhuCap);
    }
}
