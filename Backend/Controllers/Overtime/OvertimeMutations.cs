using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.Overtime;
using HrmsApi.Services.Overtime;

namespace HrmsApi.Controllers.Overtime;

[ExtendObjectType(typeof(RootMutations))]
public sealed class OvertimeMutations
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_STAFF, PermissionConstants.POLICY_HOD })]
    public Task<ActionResults<OvertimeDto>> TaoNhapTangCaThongThuong(OvertimeDraftInput input,
        [Service] OvertimeService service, CancellationToken ct) => service.CreateRegularAsync(input, ct);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_HOD })]
    public Task<ActionResults<OvertimeDto>> TaoNhapTangCaTheoYeuCau(OvertimeDraftInput input,
        [Service] OvertimeService service, CancellationToken ct) => service.CreateHodAsync(input, ct);
}
