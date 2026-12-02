using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BangCongThang;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BangCongThang;

public sealed class BangCongThangData(IDbHelper db) : IBangCongThangData
{
    public Task<List<BangCongThangDto>> GetListAsync(int? thang, int? nam, string? maBoPhan,
        long? kyChamCongId, string? maNhanVien, CancellationToken cancellationToken) =>
        db.ExecuteReaderAsync(
            LoadQuery.SqlLoadQuery("HrmsApi.Sql.BangCongThang.BangCongThang_GetList.sql"),
            reader => reader.MapToListAsync<BangCongThangDto>(cancellationToken),
            parameters:
            [
                new SqlParameter("@Thang", SqlDbType.Int) { Value = (object?)thang ?? DBNull.Value },
                new SqlParameter("@Nam", SqlDbType.Int) { Value = (object?)nam ?? DBNull.Value },
                new SqlParameter("@MaBoPhan", SqlDbType.Char, 2) { Value = (object?)maBoPhan ?? DBNull.Value },
                new SqlParameter("@KyChamCongId", SqlDbType.BigInt) { Value = (object?)kyChamCongId ?? DBNull.Value },
                new SqlParameter("@MaNhanVien", SqlDbType.Char, 6) { Value = (object?)maNhanVien ?? DBNull.Value }
            ], cancellationToken: cancellationToken);
}
