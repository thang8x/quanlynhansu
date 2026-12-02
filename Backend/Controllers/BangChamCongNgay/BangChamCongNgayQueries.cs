using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BangChamCongNgay;
using HrmsApi.Services.BangChamCongNgay;

namespace HrmsApi.Controllers.BangChamCongNgay;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BangChamCongNgayQueries
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<BangChamCongNgayDto>> ChiTietBangChamCongNgay(
        long id, [Service] BangChamCongNgayService service, CancellationToken cancellationToken) =>
        service.GetDetailAsync(id, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<BangChamCongNgayPage>> DanhSachBangChamCongNgay(
        BangChamCongNgayFilterInput input, [Service] BangChamCongNgayService service,
        CancellationToken cancellationToken) => service.GetPageAsync(input, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ChamCongNgayViewPage>> DanhSachChamCongNgay(
        ChamCongNgayFilterInput input, [Service] BangChamCongNgayService service,
        CancellationToken cancellationToken) => service.GetViewPageAsync(input, cancellationToken);
}
