using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienCongViec;
using HrmsApi.Services.NhanVienCongViec;
namespace HrmsApi.Controllers.NhanVienCongViec;
[ExtendObjectType(typeof(RootMutations))]
public class NhanVienCongViecMutation
{
    [Authorize]
    public Task<ActionResults<NhanVienCongViecDto>> ThemNhanVienCongViec(NhanVienCongViecInput input, [Service] INhanVienCongViecServices service) => service.CreateAsync(input);
    [Authorize]
    public Task<ActionResults<NhanVienCongViecDto>> SuaNhanVienCongViec(long id, NhanVienCongViecInput input, [Service] INhanVienCongViecServices service) => service.UpdateAsync(id, input);
    [Authorize]
    public Task<ActionResults<bool>> XoaNhanVienCongViec(long id, [Service] INhanVienCongViecServices service) => service.DeleteAsync(id);
}
