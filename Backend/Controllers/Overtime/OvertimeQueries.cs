using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.Overtime;
using HrmsApi.Services.Overtime;

namespace HrmsApi.Controllers.Overtime;

[ExtendObjectType(typeof(RootQueries))]
public sealed class OvertimeQueries
{
    [Authorize]
    public Task<ActionResults<OvertimePage>> DanhSachTangCa(OvertimeFilterInput input,
        [Service] OvertimeService service, CancellationToken ct,
        int pageIndex = PagingConstants.FirstPage, int pageSize = PagingConstants.DefaultPageSize) =>
        service.GetPageAsync(input, pageIndex, pageSize, ct);

    [Authorize]
    public Task<ActionResults<OvertimeDto>> ChiTietTangCa(long id, [Service] OvertimeService service,
        CancellationToken ct) => service.GetDetailAsync(id, ct);

    [Authorize]
    public Task<ActionResults<OvertimeSourceDto>> NguonBoSungTangCa(OvertimeSourceInput input,
        [Service] OvertimeService service, CancellationToken ct) => service.GetSupplementalSourceAsync(input, ct);
}
