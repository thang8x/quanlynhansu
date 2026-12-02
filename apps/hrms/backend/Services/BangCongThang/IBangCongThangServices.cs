using HrmsApi.Dto;
using HrmsApi.Dto.BangCongThang;

namespace HrmsApi.Services.BangCongThang;

public interface IBangCongThangServices
{
    Task<ActionResults<List<BangCongThangDto>>> GetListAsync(
        int? thang = null, int? nam = null, string? maBoPhan = null,
        long? kyChamCongId = null, string? maNhanVien = null, CancellationToken cancellationToken = default);
}
