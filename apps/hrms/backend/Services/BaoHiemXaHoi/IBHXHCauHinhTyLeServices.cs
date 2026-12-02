using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;

namespace HrmsApi.Services.BaoHiemXaHoi;

public interface IBHXHCauHinhTyLeServices
{
    Task<ActionResults<BHXHCauHinhTyLePage>> GetListAsync(bool? apDung, DateTime? ngay, int pageIndex, int pageSize);
    Task<ActionResults<BHXHCauHinhTyLeDto>> GetDetailAsync(int maCauHinh);
    Task<ActionResults<BHXHCauHinhTyLeDto>> CreateAsync(BHXHCauHinhTyLeInput input);
    Task<ActionResults<BHXHCauHinhTyLeDto>> UpdateAsync(int maCauHinh, BHXHCauHinhTyLeInput input);
    Task<ActionResults<bool?>> DeleteAsync(int maCauHinh);
}
