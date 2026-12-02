using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.DanhMucPhuCap;
using HrmsApi.Services.DanhMucPhuCap;

namespace HrmsApi.Controllers.DanhMucPhuCap;

[ExtendObjectType(typeof(RootMutations))]
public class DanhMucPhuCapMutation
{
    [Authorize]
    public Task<ActionResults<DanhMucPhuCapDto>> ThemDanhMucPhuCap(DanhMucPhuCapInput input, [Service] IDanhMucPhuCapServices service)
    {
        return service.CreateAsync(input);
    }

    [Authorize]
    public Task<ActionResults<DanhMucPhuCapDto>> SuaDanhMucPhuCap(DanhMucPhuCapInput input, [Service] IDanhMucPhuCapServices service)
    {
        return service.UpdateAsync(input);
    }

    [Authorize]
    public Task<ActionResults<bool>> XoaDanhMucPhuCap(string maPhuCap, [Service] IDanhMucPhuCapServices service)
    {
        return service.DeleteAsync(maPhuCap);
    }
}
