using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BHXHDonViQueries
{
    [Authorize(Policy = BHXHHoSoConstants.View)]
    public Task<ActionResults<BHXHDonViPage>> DanhSachBHXHDonVi(
        [Service] BHXHDonViService service, string? capDonVi = null, string? trangThai = null,
        long? idDonViCha = null, int pageIndex = PagingConstants.FirstPage, int pageSize = PagingConstants.DefaultPageSize) =>
        service.GetListAsync(capDonVi, trangThai, idDonViCha, pageIndex, pageSize);

    [Authorize(Policy = BHXHHoSoConstants.View)]
    public Task<ActionResults<BHXHDonViDto>> ThongTinBHXHDonVi(long id, [Service] BHXHDonViService service) =>
        service.GetDetailAsync(id);
}
