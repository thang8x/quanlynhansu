using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.CauHinhPhuCapChucVu;
using HrmsApi.Services.CauHinhPhuCapChucVu;

namespace HrmsApi.Controllers.CauHinhPhuCapChucVu;

[ExtendObjectType(typeof(RootQueries))]
public class CauHinhPhuCapChucVuQueries
{
    [Authorize]
    public Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> DanhSachCauHinhPhuCapChucVu(
        [Service] ICauHinhPhuCapChucVuServices service, string? keyword = null)
        => service.GetListAsync(keyword);

    [Authorize]
    public Task<ActionResults<CauHinhPhuCapChucVuDto>> ThongTinCauHinhPhuCapChucVu(
        long id, [Service] ICauHinhPhuCapChucVuServices service)
        => service.GetDetailAsync(id);

    [Authorize]
    public Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> TimKiemPhuCapTheoBoPhan(
        string maBoPhan, [Service] ICauHinhPhuCapChucVuServices service)
        => service.GetByDepartmentAsync(maBoPhan);

    [Authorize]
    public Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> TimKiemPhuCapTheoChucVu(
        string maChucVu, [Service] ICauHinhPhuCapChucVuServices service)
        => service.GetByPositionAsync(maChucVu);

    [Authorize]
    public Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> ApplyHopDong(
        ApplyHopDongPhuCapInput input, [Service] ICauHinhPhuCapChucVuServices service)
        => service.ApplyHopDongAsync(input);
}
