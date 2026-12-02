using HrmsApi.Dto.NgayLe;
namespace HrmsApi.Repositories.NgayLe;

public interface INgayLeData
{
    Task<List<NgayLeDto>> GetListAsync(short? nam, string? loaiNgayLe, bool? trangThai, string? keyword);
    Task<NgayLeDto?> GetDetailAsync(long id);
    Task<NgayLeDto?> SaveAsync(long? id, NgayLeInput input, string user, DateTime now);
    Task<int> DeleteAsync(long id);
}
