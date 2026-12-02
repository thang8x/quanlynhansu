using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BHXHHoSoQueries
{
    [Authorize(Policy = BHXHHoSoConstants.View)]
    public Task<ActionResults<bool>> KiemTraHoSoBHXH(
        string maNV, [Service] BHXHHoSoService service, CancellationToken ct) =>
        service.KiemTraHoSoAsync(maNV, ct);

    [Authorize(Policy = BHXHHoSoConstants.View)]
    public Task<ActionResults<BHXHHoSoPage>> DanhSachHoSoBHXH(
        [Service] BHXHHoSoService service, CancellationToken ct,
        int pageIndex = PagingConstants.FirstPage, int pageSize = PagingConstants.DefaultPageSize) =>
        service.GetPageAsync(pageIndex, pageSize, ct);
}
