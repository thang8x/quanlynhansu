using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootMutations))]
public sealed class BHXHLoaiBienDongMutations
{
    [Authorize]
    public Task<ActionResults<BHXHLoaiBienDongDto>> CreateBHXHLoaiBienDong(
        string maLoaiBienDong, BHXHLoaiBienDongInput input, [Service] BHXHLoaiBienDongService service) =>
        service.SaveAsync(maLoaiBienDong, input, create: true);

    [Authorize]
    public Task<ActionResults<BHXHLoaiBienDongDto>> UpdateBHXHLoaiBienDong(
        string maLoaiBienDong, BHXHLoaiBienDongInput input, [Service] BHXHLoaiBienDongService service) =>
        service.SaveAsync(maLoaiBienDong, input, create: false);

    [Authorize]
    public Task<ActionResults<bool?>> DeleteBHXHLoaiBienDong(
        string maLoaiBienDong, [Service] BHXHLoaiBienDongService service) =>
        service.DeleteAsync(maLoaiBienDong);
}
