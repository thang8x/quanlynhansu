using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.CauHinhPhuCapChucVu;
using HrmsApi.Services.CauHinhPhuCapChucVu;

namespace HrmsApi.Controllers.CauHinhPhuCapChucVu;

[ExtendObjectType(typeof(RootMutations))]
public class CauHinhPhuCapChucVuMutations
{
    [Authorize]
    public Task<ActionResults<CauHinhPhuCapChucVuDto>> ThemCauHinhPhuCapChucVu(
        CauHinhPhuCapChucVuInput input, [Service] ICauHinhPhuCapChucVuServices service)
        => service.CreateAsync(input);

    [Authorize]
    public Task<ActionResults<CauHinhPhuCapChucVuDto>> SuaCauHinhPhuCapChucVu(
        CauHinhPhuCapChucVuInput input, [Service] ICauHinhPhuCapChucVuServices service)
        => service.UpdateAsync(input);

    [Authorize]
    public Task<ActionResults<bool>> XoaCauHinhPhuCapChucVu(
        long id, [Service] ICauHinhPhuCapChucVuServices service)
        => service.DeleteAsync(id);
}
