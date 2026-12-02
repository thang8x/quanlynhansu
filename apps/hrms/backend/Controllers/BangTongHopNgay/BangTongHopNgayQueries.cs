using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BangTongHopNgay;
using HrmsApi.Services.BangTongHopNgay;

namespace HrmsApi.Controllers.BangTongHopNgay;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BangTongHopNgayQueries
{
    [Authorize]
    public Task<ActionResults<List<BangTongHopNgayDto>>> BangTongHopNgay(
        [Service] IBangTongHopNgayServices service,
        int? thang = null, int? nam = null, string? maBoPhan = null, string? maNhanVien = null) =>
        service.GetListAsync(thang, nam, maBoPhan, maNhanVien);
}
