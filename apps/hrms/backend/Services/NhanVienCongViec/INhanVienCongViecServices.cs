using HrmsApi.Dto;
using HrmsApi.Dto.NhanVienCongViec;
namespace HrmsApi.Services.NhanVienCongViec;

public interface INhanVienCongViecServices
{
    Task<ActionResults<List<NhanVienCongViecDto>>> GetListAsync(string? maNhanVien, bool? isActive);
    Task<ActionResults<NhanVienCongViecDto>> GetDetailAsync(long id);
    Task<ActionResults<NhanVienCongViecDto>> CreateAsync(NhanVienCongViecInput input);
    Task<ActionResults<NhanVienCongViecDto>> UpdateAsync(long id, NhanVienCongViecInput input);
    Task<ActionResults<bool>> DeleteAsync(long id);
}
