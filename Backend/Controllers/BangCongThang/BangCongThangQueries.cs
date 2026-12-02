using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.BangCongThang;
using HrmsApi.Services.BangCongThang;

namespace HrmsApi.Controllers.BangCongThang;

[ExtendObjectType(typeof(RootQueries))]
public sealed class BangCongThangQueries
{
    [Authorize]
    public Task<ActionResults<List<BangCongThangDto>>> BangCongThang(
        [Service] IBangCongThangServices service,
        int? thang = null, int? nam = null, string? maBoPhan = null,
        long? kyChamCongId = null, string? maNhanVien = null, CancellationToken cancellationToken = default) =>
        service.GetListAsync(thang, nam, maBoPhan, kyChamCongId, maNhanVien, cancellationToken);
}
