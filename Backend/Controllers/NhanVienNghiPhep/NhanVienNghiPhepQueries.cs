using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienNghiPhep;
using HrmsApi.Services.NhanVienNghiPhep;

namespace HrmsApi.Controllers.NhanVienNghiPhep;

[ExtendObjectType(typeof(RootQueries))]
public sealed class NhanVienNghiPhepQueries
{
    [Authorize]
    public Task<ActionResults<LichSuNhanVienNghiPhepPage>> LichSuNhanVienNghiPhep(
        [Service] INhanVienNghiPhepQueryService service, LichSuNhanVienNghiPhepInput? input = null) =>
        service.GetHistoryAsync(input);

    [Authorize]
    public Task<ActionResults<LichSuNhanVienNghiPhepPage>> XemLichSuNghiPhepTheoNhanVien(
        string maNhanVien, [Service] INhanVienNghiPhepQueryService service, LichSuNhanVienNghiPhepInput? input = null) =>
        service.GetEmployeeHistoryAsync(maNhanVien, input);

    [Authorize]
    public Task<ActionResults<ThongKeNghiPhepCuaNhanVienDto>> ThongKeNghiPhepCuaNhanVien(
        string maNhanVien, [Service] INhanVienNghiPhepQueryService service, ThongKeNghiPhepInput? input = null) =>
        service.GetStatisticsAsync(maNhanVien, input);
}
