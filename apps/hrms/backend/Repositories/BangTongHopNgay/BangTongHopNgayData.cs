using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BangTongHopNgay;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BangTongHopNgay;

public sealed class BangTongHopNgayData(IDbHelper db) : IBangTongHopNgayData
{
    public Task<List<BangTongHopNgayDto>> GetListAsync(int thang, int nam, string? maBoPhan, string? maNhanVien) =>
        db.ExecuteQueryAsync<BangTongHopNgayDto>(
            LoadQuery.SqlLoadQuery("HrmsApi.Sql.BangTongHopNgay.BangTongHopNgay_GetList.sql"),
            parameters:
            [
                new SqlParameter("@Thang", SqlDbType.Int) { Value = thang },
                new SqlParameter("@Nam", SqlDbType.Int) { Value = nam },
                new SqlParameter("@MaBoPhan", SqlDbType.Char, 2) { Value = (object?)maBoPhan ?? DBNull.Value },
                new SqlParameter("@MaNhanVien", SqlDbType.Char, 6) { Value = (object?)maNhanVien ?? DBNull.Value }
            ]);
}
