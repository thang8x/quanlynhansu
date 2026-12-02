using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;
using HrmsApi.Constants;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BHXHLoaiBienDongQueries
{
    [Authorize]
    public Task<ActionResults<BHXHLoaiBienDongPage>> DanhSachBHXHLoaiBienDong(
        [Service] BHXHLoaiBienDongService service, string? nhomBienDong = null, bool? trangThai = null,
        int pageIndex = PagingConstants.FirstPage, int pageSize = PagingConstants.DefaultPageSize) =>
        service.GetListAsync(nhomBienDong, trangThai, pageIndex, pageSize);

    [Authorize]
    public Task<ActionResults<BHXHLoaiBienDongDto>> ThongTinBHXHLoaiBienDong(
        string maLoaiBienDong, [Service] BHXHLoaiBienDongService service) =>
        service.GetDetailAsync(maLoaiBienDong);
}
