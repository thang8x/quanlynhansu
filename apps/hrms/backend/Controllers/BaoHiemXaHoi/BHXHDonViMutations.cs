using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootMutations))]
public sealed class BHXHDonViMutations
{
    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<BHXHDonViDto>> CreateBHXHDonVi(BHXHDonViInput input, [Service] BHXHDonViService service) =>
        service.SaveAsync(null, input);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<BHXHDonViDto>> UpdateBHXHDonVi(long id, BHXHDonViInput input, [Service] BHXHDonViService service) =>
        service.SaveAsync(id, input);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool?>> DeleteBHXHDonVi(long id, [Service] BHXHDonViService service) =>
        service.DeleteAsync(id);
}
