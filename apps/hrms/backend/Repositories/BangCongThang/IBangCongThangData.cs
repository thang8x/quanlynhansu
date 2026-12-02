using HrmsApi.Dto.BangCongThang;

namespace HrmsApi.Repositories.BangCongThang;

public interface IBangCongThangData
{
    Task<List<BangCongThangDto>> GetListAsync(int? thang, int? nam, string? maBoPhan,
        long? kyChamCongId, string? maNhanVien, CancellationToken cancellationToken);
}
