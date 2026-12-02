using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.ServiceCharge;
using HrmsApi.Services.ServiceCharge;

namespace HrmsApi.Controllers.ServiceCharge;

[ExtendObjectType(typeof(RootQueries))]
public sealed class ServiceChargeQueries
{
    /// <summary>Lấy kỳ theo tháng/năm; không truyền cả hai sẽ dùng tháng hiện tại của server.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeDto>> ThongTinKyServiceCharge(
        [Service] ServiceChargeService service, CancellationToken cancellationToken, int? nam = null, int? thang = null) =>
        service.GetPeriodAsync(nam, thang, cancellationToken);

    /// <summary>Danh sách phân bổ của đúng kỳ Service Charge, có phân trang.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeStaffPage>> DanhSachServiceChargeNhanVien(long serviceChargeId,
        [Service] ServiceChargeService service, CancellationToken cancellationToken, int page = 1, int pageSize = 20) =>
        service.GetStaffAsync(serviceChargeId, page, pageSize, cancellationToken);

    /// <summary>Tra cấu hình theo kỳ lương; data null nghĩa là kỳ chưa có thiết lập.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeDto>> ThongTinServiceCharge(long kyLuong,
        [Service] ServiceChargeService service, CancellationToken cancellationToken) =>
        service.GetAsync(kyLuong, cancellationToken);
}
