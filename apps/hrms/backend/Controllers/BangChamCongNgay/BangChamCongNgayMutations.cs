using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BangChamCongNgay;
using HrmsApi.Services.BangChamCongNgay;

namespace HrmsApi.Controllers.BangChamCongNgay;

[ExtendObjectType(typeof(RootMutations))]
public sealed class BangChamCongNgayMutations
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<BangChamCongNgayDto>> UpdateBangChamCongNgay(
        long id, BangChamCongNgayUpdateInput input, [Service] BangChamCongNgayService service,
        CancellationToken cancellationToken) => service.UpdateAsync(id, input, cancellationToken);
}
