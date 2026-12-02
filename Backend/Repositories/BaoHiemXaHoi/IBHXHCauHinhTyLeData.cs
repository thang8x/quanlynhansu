using HrmsApi.Dto.BaoHiemXaHoi;

namespace HrmsApi.Repositories.BaoHiemXaHoi;

public interface IBHXHCauHinhTyLeData
{
    Task<BHXHCauHinhTyLePage> GetListAsync(bool? apDung, DateTime? ngay, int pageIndex, int pageSize);
    Task<BHXHCauHinhTyLeDto?> GetDetailAsync(int maCauHinh);
    Task<BHXHCauHinhTyLeDto?> SaveAsync(int? maCauHinh, BHXHCauHinhTyLeInput input, string user, DateTime now);
    Task<int> DeleteAsync(int maCauHinh);
}
