using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienCongViec;
using HrmsApi.Services.NhanVienCongViec;
namespace HrmsApi.Controllers.NhanVienCongViec;
[ExtendObjectType(typeof(RootQueries))]
public class NhanVienCongViecQueries
{
    [Authorize]
    public Task<ActionResults<List<NhanVienCongViecDto>>> DanhSachNhanVienCongViec([Service] INhanVienCongViecServices service, string? maNhanVien = null, bool? isActive = null) => service.GetListAsync(maNhanVien, isActive);
    [Authorize]
    public Task<ActionResults<NhanVienCongViecDto>> ThongTinNhanVienCongViec(long id, [Service] INhanVienCongViecServices service) => service.GetDetailAsync(id);
}
