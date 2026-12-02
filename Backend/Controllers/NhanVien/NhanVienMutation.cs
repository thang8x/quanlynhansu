using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVien;
using HrmsApi.Services.NhanVien;

namespace HrmsApi.Controllers.NhanVien;

// Require the existing JWT authentication for employee operations.
[ExtendObjectType(typeof(RootMutations))]
public class NhanVienMutation
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<NhanVienPayload>> TaoNhanVienTuTuyenDung(NhanVienTuTuyenDungInput input,
        [Service] INhanVienServices service)
    {
        return service.CreateFromRecruitmentAsync(input);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<NhanVienPayload>> ThemNhanVien(NhanVienCreateInput input,
        [Service] INhanVienServices service)
    {
        return service.CreateAsync(input);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<NhanVienPayload>> SuaNhanVien(NhanVienUpdateInput input,
        [Service] INhanVienServices service)
    {
        return service.UpdateAsync(input);
    }

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<bool>> XoaNhanVien(string maNhanVien,
        [Service] INhanVienServices service)
    {
        return service.DeleteAsync(maNhanVien);
    }
}
