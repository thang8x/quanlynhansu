using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.MasterCode;
using HrmsApi.Services.MasterCode;

namespace HrmsApi.Controllers.MasterCode;

// Các thao tác quản lý danh mục yêu cầu JWT như module NhanVien.
[ExtendObjectType(typeof(RootMutations))]
public class MasterCodeMutation
{
    public Task<ActionResults<MasterCodeDto>> ThemMasterCode(MasterCodeInput input,
        [Service] IMasterCodeServices service)
    {
        return service.CreateAsync(input);
    }

    public Task<ActionResults<MasterCodeDto>> SuaMasterCode(MasterCodeInput input,
        [Service] IMasterCodeServices service)
    {
        return service.UpdateAsync(input);
    }

    public Task<ActionResults<bool>> XoaMasterCode(string maKey,
        [Service] IMasterCodeServices service)
    {
        return service.DeleteAsync(maKey);
    }
}
