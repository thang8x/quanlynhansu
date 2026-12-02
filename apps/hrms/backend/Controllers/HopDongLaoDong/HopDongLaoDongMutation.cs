using HotChocolate.Authorization;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Services.HopDongLaoDong;

namespace HrmsApi.Controllers.HopDongLaoDong;

[ExtendObjectType(typeof(RootMutations))]
public class HopDongLaoDongMutation
{
    [Authorize(Policy = "HOPDONG_CREATE")]
    public Task<HopDongMutationResponse> CreateHopDong(CreateHopDongInput input, [Service] IHopDongLaoDongServices service)
    {
        return service.CreateAsync(input);
    }

    [Authorize(Policy = "HOPDONG_CREATE")]
    public Task<HopDongMutationResponse> SuaHopDong(UpdateHopDongInput input, [Service] IHopDongLaoDongServices service)
    {
        return service.UpdateAsync(input);
    }

    [Authorize(Policy = "HOPDONG_STATUS_UPDATE")]
    public Task<HopDongMutationResponse> ChuyenTrangThaiHopDong(ChuyenTrangThaiHopDongInput input, [Service] IHopDongLaoDongServices service)
    {
        return service.ChangeStatusAsync(input);
    }

    [Authorize(Policy = "HOPDONG_CREATE")]
    [Authorize(Policy = "NHANVIEN_CREATE")]
    public Task<CreateHopDongThuViecResponse> CreateHopDongThuViecTuTiepNhan(CreateHopDongThuViecTuTiepNhanInput input, [Service] IHopDongLaoDongServices service)
    {
        return service.CreateFromReceptionAsync(input);
    }
}
