using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootMutations))]
public sealed class BHXHBienDongMutations
{
    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<BHXHBienDongDto>> CreateBHXHBienDong(BHXHBienDongInput input, [Service] BHXHBienDongService service) =>
        service.SaveAsync(null, input);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<BHXHBienDongDto>> UpdateBHXHBienDong(
        long maBienDong, BHXHBienDongInput input, [Service] BHXHBienDongService service) =>
        service.SaveAsync(maBienDong, input);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool?>> DeleteBHXHBienDong(long maBienDong, [Service] BHXHBienDongService service) =>
        service.DeleteAsync(maBienDong);
}
