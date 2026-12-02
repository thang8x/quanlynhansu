using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Services.TuyenDung;

namespace HrmsApi.Controllers.TuyenDung;

[ExtendObjectType(typeof(RootQueries))]
public class TuyenDungQueries
{
    [Authorize]
    public Task<ActionResults<List<TuyenDungDto>>> DanhSachNhanSuNhanViec(
        [Service] ITuyenDungServices service, string? keyword = null)
    {
        return service.GetNhanSuNhanViecAsync(keyword);
    }

    [Authorize]
    public Task<ActionResults<TuyenDungDto>> ThongTinNhanSuNhanViec(long id,
        [Service] ITuyenDungServices service)
    {
        return service.GetNhanSuNhanViecDetailAsync(id);
    }

    [Authorize]
    public Task<ActionResults<List<TuyenDungDto>>> DanhSachTuyenDung(
        [Service] ITuyenDungServices service, string? keyword = null)
    {
        return service.GetListAsync(keyword);
    }

    [Authorize]
    public Task<ActionResults<TuyenDungDto>> ThongTinTuyenDung(long id,
        [Service] ITuyenDungServices service)
    {
        return service.GetDetailAsync(id);
    }

    [Authorize]
    public Task<ActionResults<NhanVienSourceDetail>> TuyenDungForNhanVien(long id,
        [Service] ITuyenDungServices service)
    {
        return service.GetForNhanVienAsync(id);
    }

    [Authorize]
    public Task<ActionResults<HopDongSourceDetail>> TuyenDungForHopDong(long id,
        [Service] ITuyenDungServices service)
    {
        return service.GetForHopDongAsync(id);
    }
}
