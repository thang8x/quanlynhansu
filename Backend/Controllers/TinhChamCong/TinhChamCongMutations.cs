using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.TinhChamCong;
using HrmsApi.Services.TinhChamCong;

namespace HrmsApi.Controllers.TinhChamCong;

[ExtendObjectType(typeof(RootMutations))]
public sealed class TinhChamCongMutations
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<TinhChamCongResultDto>> TinhChamCongNgayTheoNhanVien(
        TinhChamCongNgayInput input, [Service] ITinhChamCongServices service, CancellationToken cancellationToken) =>
        service.TinhNgayAsync(input, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<TinhChamCongResultDto>> TinhChamCongHangLoat(
        TinhChamCongHangLoatInput input, [Service] ITinhChamCongServices service, CancellationToken cancellationToken) =>
        service.TinhHangLoatAsync(input, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<TinhChamCongResultDto>> ChamCongThang(
        ChamCongThangInput input, [Service] ITinhChamCongServices service, CancellationToken cancellationToken) =>
        service.ChamCongThangAsync(input, cancellationToken);
}
