using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Services.TuyenDung;

namespace HrmsApi.Controllers.TuyenDung;

[ExtendObjectType(typeof(RootMutations))]
public class TuyenDungMutation
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<long>> CreateTuyenDung(TuyenDungCreateInput input, [Service] ITuyenDungServices service)
    {
        return service.CreateAsync(input);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<long>> UpdateTuyenDung(TuyenDungUpdateInput input, [Service] ITuyenDungServices service)
    {
        return service.UpdateAsync(input);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<bool>> DeleteTuyenDung(long id, [Service] ITuyenDungServices service)
    {
        return service.DeleteAsync(id);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<long>> UpdateTuyenDungStatus(UpdateTuyenDungStatusInput input, [Service] ITuyenDungServices service)
    {
        return service.UpdateStatusAsync(input);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<long>> ConfirmNhanViec(ConfirmNhanViecInput input, [Service] ITuyenDungServices service)
    {
        return service.ConfirmNhanViecAsync(input);
    }
}
