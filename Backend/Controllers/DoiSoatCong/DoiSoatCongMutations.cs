using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DoiSoat;
using HrmsApi.Services.DoiSoat;

namespace HrmsApi.Controllers.DoiSoatCong;

[ExtendObjectType(typeof(RootMutations))]
public sealed class DoiSoatCongMutations
{
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<TaoKyDoiSoatCongResult>> TaoKyDoiSoatCong(
        string maBoPhan, int thang, int nam, [Service] IDoiSoatServices service, CancellationToken cancellationToken) =>
        service.TaoKyDoiSoatCongAsync(maBoPhan, thang, nam, cancellationToken);

    /// <summary>Chạy kiểm tra theo kỳ và ghi lại kết quả mới nhất, kể cả khi có dòng công không đạt.</summary>
    [Authorize(Roles = new[] { PermissionConstants.POLICY_ADMIN, PermissionConstants.POLICY_HR_STAFF })]
    public Task<ActionResults<KiemTraCongRunResult>> KiemTraCongTheoKy(
        long kyChamCongId, [Service] IDoiSoatServices service, CancellationToken cancellationToken,
        string maTinhTrangNghiPhepDuyet = NghiPhepConstants.Approved, string? trangThaiKyBiChan = null, bool choPhepDuLieuCu = false) =>
        service.KiemTraCongTheoKyAsync(kyChamCongId, maTinhTrangNghiPhepDuyet, trangThaiKyBiChan, choPhepDuLieuCu, cancellationToken);
}
