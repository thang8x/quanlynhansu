using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BHXHBienDongQueries
{
    [Authorize(Policy = BHXHHoSoConstants.View)]
    public Task<ActionResults<BHXHBienDongPage>> DanhSachBHXHBienDong(
        [Service] BHXHBienDongService service, string? maNV = null, string? thangNam = null,
        string? maLoaiBienDong = null, string? trangThai = null,
        int pageIndex = PagingConstants.FirstPage, int pageSize = PagingConstants.DefaultPageSize) =>
        service.GetListAsync(maNV, thangNam, maLoaiBienDong, trangThai, pageIndex, pageSize);

    [Authorize(Policy = BHXHHoSoConstants.View)]
    public Task<ActionResults<BHXHBienDongDto>> ThongTinBHXHBienDong(long maBienDong, [Service] BHXHBienDongService service) =>
        service.GetDetailAsync(maBienDong);
}
