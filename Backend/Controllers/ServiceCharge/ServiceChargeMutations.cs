using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.ServiceCharge;
using HrmsApi.Services.ServiceCharge;

namespace HrmsApi.Controllers.ServiceCharge;

[ExtendObjectType(typeof(RootMutations))]
public sealed class ServiceChargeMutations
{
    /// <summary>Chạy phân bổ bằng procedure; người thực hiện lấy từ phiên đăng nhập.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeRunResult>> PhanBoServiceCharge(long serviceChargeId, long kyChamCongId,
        string trangThaiSCDuocTinh, [Service] ServiceChargeService service, CancellationToken cancellationToken) =>
        service.AllocateAsync(serviceChargeId, kyChamCongId, trangThaiSCDuocTinh, cancellationToken);

    /// <summary>Tạo cấu hình với trạng thái TEMPORATE. Tháng/năm lấy từ kỳ lương.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeDto>> CreateServiceCharge(ServiceChargeInput input,
        [Service] ServiceChargeService service, CancellationToken cancellationToken) =>
        service.SaveAsync(null, input, cancellationToken);

    /// <summary>Cập nhật cấu hình chưa hoàn tất và giữ nguyên thông tin người tạo.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeDto>> UpdateServiceCharge(long id, ServiceChargeInput input,
        [Service] ServiceChargeService service, CancellationToken cancellationToken) =>
        service.SaveAsync(id, input, cancellationToken);

    /// <summary>Kiểm tra thứ tự chuyển trạng thái và ghi audit từ tài khoản đăng nhập.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_OWNER,
        PermissionConstants.POLICY_MANAGER, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<ServiceChargeDto>> UpdateTrangThaiServiceCharge(long id, string trangThai,
        [Service] ServiceChargeService service, CancellationToken cancellationToken) =>
        service.ChangeStatusAsync(id, trangThai, cancellationToken);
}
