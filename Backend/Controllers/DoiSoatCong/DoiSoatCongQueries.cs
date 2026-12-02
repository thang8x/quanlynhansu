using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DoiSoat;
using HrmsApi.Services.DoiSoat;

namespace HrmsApi.Controllers.DoiSoatCong;

/// <summary>Read-only GraphQL queries for attendance reconciliation.</summary>
[ExtendObjectType(typeof(RootQueries))]
public sealed class DoiSoatCongQueries
{
    /// <summary>
    /// Screen: Attendance reconciliation &gt; Schedule conflicts.
    /// Function: Preview overlapping non-cancelled timed assignments (rules C03 and C05) for a period.
    /// Roles: HR staff and administrators only; HOD department scoping is not yet implemented.
    /// Source: PhanCongCa and KyChamCong via dbo.sp_DoiSoatCong_KiemTraPhanCong.
    /// Side effects: None. This preview is not a reconciliation run and cannot gate period closing.
    /// </summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    [GraphQLDescription("Read-only preview of schedule overlaps for an attendance period; does not create a run or close issues.")]
    public Task<ActionResults<List<PhanCongChongCheoDto>>> PhanCongChongCheo(
        long kyChamCongId,
        [Service] IDoiSoatServices service,
        CancellationToken cancellationToken) =>
        service.GetPhanCongChongCheoAsync(kyChamCongId, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<List<DoiSoatRuleDto>>> DanhSachQuyTacDoiSoat(
        bool? kichHoat, [Service] IDoiSoatServices service, CancellationToken cancellationToken) =>
        service.GetRulesAsync(kichHoat, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<DoiSoatPage<DoiSoatRunDto>>> DanhSachLanChayDoiSoat(
        DoiSoatRunFilter input, [Service] IDoiSoatServices service, CancellationToken cancellationToken) =>
        service.GetRunsAsync(input, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<DoiSoatRunDetail>> ChiTietLanChayDoiSoat(
        long doiSoatCongId, [Service] IDoiSoatServices service, CancellationToken cancellationToken) =>
        service.GetRunAsync(doiSoatCongId, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<DoiSoatPage<DoiSoatIssueDto>>> DanhSachBatThuongChamCong(
        long doiSoatCongId, DoiSoatIssueFilter input, [Service] IDoiSoatServices service,
        CancellationToken cancellationToken) =>
        service.GetIssuesAsync(doiSoatCongId, input, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<DoiSoatPage<DoiSoatExceptionDto>>> DanhSachNgoaiLeDoiSoatCong(
        long doiSoatCongId, DoiSoatPageInput input, [Service] IDoiSoatServices service,
        CancellationToken cancellationToken) =>
        service.GetExceptionsAsync(doiSoatCongId, input, cancellationToken);

    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<DoiSoatPage<DoiSoatAuditDto>>> LichSuDoiSoatCong(
        long doiSoatCongId, DoiSoatPageInput input, [Service] IDoiSoatServices service,
        CancellationToken cancellationToken) =>
        service.GetHistoryAsync(doiSoatCongId, input, cancellationToken);

    /// <summary>Đọc lần kiểm tra mới nhất và phân trang chi tiết của kỳ được chọn.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<KiemTraCongResult>> KetQuaKiemTraCong(
        long kyChamCongId, DoiSoatPageInput? input, [Service] IDoiSoatServices service, CancellationToken cancellationToken) =>
        service.GetKetQuaKiemTraCongAsync(kyChamCongId, input ?? new DoiSoatPageInput(), cancellationToken);

    /// <summary>Đánh giá điều kiện chốt trên dữ liệu hiện tại, không ghi thêm lần kiểm tra.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<KiemTraChotCongDto>> KiemTraChotCong(
        long kyChamCongId, [Service] IDoiSoatServices service, CancellationToken cancellationToken) =>
        service.GetKiemTraChotCongAsync(kyChamCongId, cancellationToken);
}
