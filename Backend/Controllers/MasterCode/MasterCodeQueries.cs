using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.MasterCode;
using HrmsApi.Services.MasterCode;

namespace HrmsApi.Controllers.MasterCode;

[ExtendObjectType(typeof(RootQueries))]
public class MasterCodeQueries
{
    // Dùng chung cho combobox: value = MaKey, label = TenGiaTri.
    [Authorize]
    public Task<ActionResults<List<MasterCodeDto>>> DanhSachMasterCode(string phanLoai,
        [Service] IMasterCodeServices service, string? keyword = null)
    {
        return service.GetListAsync(phanLoai, keyword);
    }

    [Authorize]
    public Task<ActionResults<MasterCodeDto>> ThongTinMasterCode(string maKey,
        [Service] IMasterCodeServices service)
    {
        return service.GetDetailAsync(maKey);
    }
}
