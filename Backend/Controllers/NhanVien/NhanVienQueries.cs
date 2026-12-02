using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVien;
using HrmsApi.Services.NhanVien;

namespace HrmsApi.Controllers.NhanVien;

[ExtendObjectType(typeof(RootQueries))]
public class NhanVienQueries
{
    // Search runs in SQL; an empty keyword returns the normal list
    [Authorize]
    public Task<ActionResults<List<NhanVienDto>>> DanhSachNhanVien(
        [Service] INhanVienServices service, string? keyword = null, string? maBoPhan = null)
    {
        return service.GetListAsync(keyword, maBoPhan);
    }

    [Authorize]
    public Task<ActionResults<NhanVienDto>> ThongTinNhanVien(string maNhanVien,
        [Service] INhanVienServices service)
    {
        return service.GetDetailAsync(maNhanVien);
    }

    [Authorize]
    public Task<ActionResults<List<NhanVienQuanHeDto>>> DanhSachNhanVienQuanHe(string maNhanVien,
        [Service] INhanVienServices service)
    {
        return service.GetQuanHeAsync(maNhanVien);
    }

    [Authorize]
    public Task<ActionResults<List<NhanVienQuaTrinhDaoTaoDto>>> DanhSachNhanVienQuaTrinhDaoTao(string maNhanVien,
        [Service] INhanVienServices service)
    {
        return service.GetQuaTrinhDaoTaoAsync(maNhanVien);
    }

    [Authorize]
    public Task<ActionResults<List<NhanVienKinhNghiemDto>>> DanhSachNhanVienKinhNghiem(string maNhanVien,
        [Service] INhanVienServices service)
    {
        return service.GetKinhNghiemAsync(maNhanVien);
    }

    // Preview only: this code is not reserved for a future insert.
    [Authorize]
    public Task<ActionResults<string>> PhatSinhMaNhanVien(
        [Service] INhanVienServices service)
    {
        return service.GenerateCodeAsync();
    }
}
