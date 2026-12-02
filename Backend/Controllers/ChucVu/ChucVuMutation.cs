using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.ChucVu;
using HrmsApi.Services.ChucVu;

namespace HrmsApi.Controllers.ChucVu;

[ExtendObjectType(typeof(RootMutations))]
public class ChucVuMutation
{
    [Authorize]
    public Task<ActionResults<ChucVuDto>> ThemChucVu(ChucVuInput input, [Service] IChucVuServices service)
    {
        return service.CreateAsync(input);
    }

    [Authorize]
    public Task<ActionResults<ChucVuDto>> SuaChucVu(ChucVuInput input, [Service] IChucVuServices service)
    {
        return service.UpdateAsync(input);
    }

    [Authorize]
    public Task<ActionResults<bool>> XoaChucVu(string maChucVu, [Service] IChucVuServices service)
    {
        return service.DeleteAsync(maChucVu);
    }
}
