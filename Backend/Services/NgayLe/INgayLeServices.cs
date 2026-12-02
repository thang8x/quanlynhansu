using HrmsApi.Dto;
using HrmsApi.Dto.NgayLe;
namespace HrmsApi.Services.NgayLe;

public interface INgayLeServices
{
    Task<ActionResults<List<NgayLeDto>>> GetListAsync(short? nam, string? loaiNgayLe, bool? trangThai, string? keyword);
    Task<ActionResults<NgayLeDto>> GetDetailAsync(long id);
    Task<ActionResults<NgayLeDto>> CreateAsync(NgayLeInput input);
    Task<ActionResults<NgayLeDto>> UpdateAsync(long id, NgayLeInput input);
    Task<ActionResults<bool>> DeleteAsync(long id);
}
