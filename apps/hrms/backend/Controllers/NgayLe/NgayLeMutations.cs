using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.NgayLe;
using HrmsApi.Services.NgayLe;
namespace HrmsApi.Controllers.NgayLe;

[ExtendObjectType(typeof(RootMutations))]
public sealed class NgayLeMutations
{
    [Authorize]
    public Task<ActionResults<NgayLeDto>> CreateNgayLe(NgayLeInput input,[Service] INgayLeServices service) => service.CreateAsync(input);
    [Authorize]
    public Task<ActionResults<NgayLeDto>> UpdateNgayLe(long id,NgayLeInput input,[Service] INgayLeServices service) => service.UpdateAsync(id,input);
    [Authorize]
    public Task<ActionResults<bool>> DeleteNgayLe(long id,[Service] INgayLeServices service) => service.DeleteAsync(id);
}
