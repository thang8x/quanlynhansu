using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.NgayLe;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BangTongHopNgay;

public sealed class BangChamCongExcelData(IDbHelper db) : IBangChamCongExcelData
{
    public Task<List<NgayLeDto>> GetNgayLeAsync(DateTime tuNgay, DateTime denNgay) =>
        db.ExecuteQueryAsync<NgayLeDto>(
            LoadQuery.SqlLoadQuery("HrmsApi.Sql.BangTongHopNgay.BangTongHopNgay_GetNgayLe.sql"),
            parameters:
            [
                new SqlParameter("@TuNgay", SqlDbType.Date) { Value = tuNgay.Date },
                new SqlParameter("@DenNgay", SqlDbType.Date) { Value = denNgay.Date }
            ]);
}
