using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootMutations))]
public sealed class BHXHCauHinhTyLeMutations
{
    [Authorize]
    public Task<ActionResults<BHXHCauHinhTyLeDto>> CreateBHXHCauHinhTyLe(BHXHCauHinhTyLeInput input, [Service] IBHXHCauHinhTyLeServices service) => service.CreateAsync(input);
    [Authorize]
    public Task<ActionResults<BHXHCauHinhTyLeDto>> UpdateBHXHCauHinhTyLe(int maCauHinh, BHXHCauHinhTyLeInput input, [Service] IBHXHCauHinhTyLeServices service) => service.UpdateAsync(maCauHinh, input);
    [Authorize]
    public Task<ActionResults<bool?>> DeleteBHXHCauHinhTyLe(int maCauHinh, [Service] IBHXHCauHinhTyLeServices service) => service.DeleteAsync(maCauHinh);
}
