using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.KyChamCong;
using HrmsApi.Services.KyChamCong;
namespace HrmsApi.Controllers.KyChamCong;

[ExtendObjectType(typeof(RootMutations))]
public sealed class KyChamCongMutations
{
    [Authorize]
    public Task<ActionResults<KyChamCongDto>> CreateKyChamCong(KyChamCongInput input,[Service] IKyChamCongServices service) => service.CreateAsync(input);
    [Authorize]
    public Task<ActionResults<KyChamCongDto>> UpdateKyChamCong(long id,KyChamCongInput input,[Service] IKyChamCongServices service) => service.UpdateAsync(id,input);
    [Authorize]
    public Task<ActionResults<bool>> DeleteKyChamCong(long id,[Service] IKyChamCongServices service) => service.DeleteAsync(id);
    [Authorize]
    public Task<ActionResults<KyChamCongDto>> ChotCong(long id,[Service] IKyChamCongServices service) => service.ChotCongAsync(id);
    [Authorize]
    public Task<ActionResults<KyChamCongDto>> KhoaCong(long id,[Service] IKyChamCongServices service) => service.KhoaCongAsync(id);
}
