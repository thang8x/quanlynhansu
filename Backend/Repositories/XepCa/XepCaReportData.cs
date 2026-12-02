using System.Data;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public Task<BaoCaoCaLamViecThangDto> GetBaoCaoCaLamViecThangAsync(
        int nam, int thang, string? maBoPhan, string? maNhanVien)
    {
        return db.ExecuteReaderAsync(Sql("BaoCaoCaLamViecThang"),
            reader => BaoCaoCaLamViecThangMapper.MapAsync(reader, nam, thang), parameters:
        [
            Parameter("@Nam", SqlDbType.Int, nam),
            Parameter("@Thang", SqlDbType.Int, thang),
            Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            Parameter("@MaNhanVien", SqlDbType.Char, maNhanVien, 6)
        ]);
    }

    public async Task<List<BaoCaoTongHopLogChamCongThangDto>> GetBaoCaoTongHopLogChamCongThangAsync(
        int thang, int nam, string? maBoPhan, CancellationToken cancellationToken)
    {
        // Stored procedure đã tổng hợp log theo nhân viên/ca; mapper gom các cột động
        // thành danh sách ngày để GraphQL giữ một schema ổn định giữa các tháng.
        using var table = await adoNet.QueryTableAsync("dbo.sp_BaoCaoTongHopLogChamCongThang", parameters:
        [
            Parameter("@Thang", SqlDbType.Int, thang),
            Parameter("@Nam", SqlDbType.Int, nam),
            Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2)
        ], cancellationToken: cancellationToken);

        return BaoCaoTongHopLogChamCongThangMapper.Map(table, thang, nam);
    }
}
