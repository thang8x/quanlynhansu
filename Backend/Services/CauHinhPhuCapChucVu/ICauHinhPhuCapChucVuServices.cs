using HrmsApi.Dto;
using HrmsApi.Dto.CauHinhPhuCapChucVu;

namespace HrmsApi.Services.CauHinhPhuCapChucVu;

public interface ICauHinhPhuCapChucVuServices
{
    Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> GetListAsync(string? keyword);
    Task<ActionResults<CauHinhPhuCapChucVuDto>> GetDetailAsync(long id);
    Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> GetByDepartmentAsync(string maBoPhan);
    Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> GetByPositionAsync(string maChucVu);
    Task<ActionResults<List<CauHinhPhuCapChucVuDto>>> ApplyHopDongAsync(ApplyHopDongPhuCapInput input);
    Task<ActionResults<CauHinhPhuCapChucVuDto>> CreateAsync(CauHinhPhuCapChucVuInput input);
    Task<ActionResults<CauHinhPhuCapChucVuDto>> UpdateAsync(CauHinhPhuCapChucVuInput input);
    Task<ActionResults<bool>> DeleteAsync(long id);
}
