using HotChocolate.Authorization;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Services.BaoHiemXaHoi;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BHXHCauHinhTyLeQueries
{
    [Authorize]
    public Task<ActionResults<BHXHCauHinhTyLePage>> DanhSachBHXHCauHinhTyLe(
        [Service] IBHXHCauHinhTyLeServices service, bool? apDung = null,
        [GraphQLType(typeof(DateType))] DateTime? ngay = null,
        int pageIndex = PagingConstants.FirstPage, int pageSize = PagingConstants.DefaultPageSize) =>
        service.GetListAsync(apDung, ngay, pageIndex, pageSize);

    [Authorize]
    public Task<ActionResults<BHXHCauHinhTyLeDto>> ThongTinBHXHCauHinhTyLe(int maCauHinh, [Service] IBHXHCauHinhTyLeServices service) =>
        service.GetDetailAsync(maCauHinh);
}
