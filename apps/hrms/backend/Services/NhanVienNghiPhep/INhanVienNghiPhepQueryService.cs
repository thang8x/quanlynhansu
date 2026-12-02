using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienNghiPhep;

namespace HrmsApi.Services.NhanVienNghiPhep;

public interface INhanVienNghiPhepQueryService
{
    Task<ActionResults<LichSuNhanVienNghiPhepPage>> GetHistoryAsync(LichSuNhanVienNghiPhepInput? input = null);
    Task<ActionResults<LichSuNhanVienNghiPhepPage>> GetEmployeeHistoryAsync(
        string maNhanVien, LichSuNhanVienNghiPhepInput? input = null);
    Task<ActionResults<ThongKeNghiPhepCuaNhanVienDto>> GetStatisticsAsync(
        string maNhanVien, ThongKeNghiPhepInput? input = null);
}
