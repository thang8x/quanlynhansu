using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BoPhan;
using HrmsApi.Services.BoPhan;

namespace HrmsApi.Controllers.BoPhan;

[ExtendObjectType(typeof(RootMutations))]
public class BoPhanMutation
{
    [Authorize]
    public Task<ActionResults<BoPhanDto>> ThemBoPhan(BoPhanInput input, [Service] IBoPhanServices service)
    {
        return service.CreateAsync(input);
    }

    [Authorize]
    public Task<ActionResults<BoPhanDto>> SuaBoPhan(BoPhanInput input, [Service] IBoPhanServices service)
    {
        return service.UpdateAsync(input);
    }

    [Authorize]
    public Task<ActionResults<bool>> XoaBoPhan(string maBoPhan, [Service] IBoPhanServices service)
    {
        return service.DeleteAsync(maBoPhan);
    }
}
