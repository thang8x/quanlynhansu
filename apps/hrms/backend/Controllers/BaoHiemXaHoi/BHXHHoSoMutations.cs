using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootMutations))]
public sealed class BHXHHoSoMutations
{
    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool>> LapToKhaiBHXH(string maNV, BHXHToKhaiInput input, [Service] BHXHHoSoService service) =>
        service.SaveAsync(maNV, input, create: true);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool>> CapNhatToKhaiBHXH(string maNV, BHXHToKhaiInput input, [Service] BHXHHoSoService service) =>
        service.SaveAsync(maNV, input, create: false);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool>> XoaHoSoBHXH(string maNV, [Service] BHXHHoSoService service) => service.DeleteAsync(maNV);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool>> ChotSoBHXH(string maNV, BHXHChotSoInput input, [Service] BHXHHoSoService service) =>
        service.ChotSoAsync(maNV, input);

    [Authorize(Policy = BHXHHoSoConstants.Manage)]
    public Task<ActionResults<bool>> CapSoBHXH(string maNV, DateOnly ngayCapSo, [Service] BHXHHoSoService service) =>
        service.CapSoAsync(maNV, ngayCapSo);
}
