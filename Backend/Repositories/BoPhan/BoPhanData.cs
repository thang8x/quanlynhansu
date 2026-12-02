using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BoPhan;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BoPhan;

public class BoPhanData(IDbHelper db) : IBoPhanData
{
    private readonly IDbHelper _db = db;

    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.BoPhan.BoPhan_{operation}.sql");
    }

    // Chỉ truyền giá trị bằng parameters, không ghép input vào câu SQL.
    private static SqlParameter Key(string maBoPhan)
    {
        return new("@MaBoPhan", SqlDbType.Char, 2) { Value = maBoPhan };
    }

    private static SqlParameter[] Parameters(BoPhanInput input)
    {
        return
        [
        Key(input.MaBoPhan),
        new SqlParameter("@TenBoPhan", SqlDbType.NVarChar, 50) { Value = input.TenBoPhan },
        new SqlParameter("@TruongBoPhan", SqlDbType.Char, 6) { Value = (object?)input.TruongBoPhan ?? DBNull.Value }
    ];
    }

    public Task<List<BoPhanDto>> GetListAsync(string? keyword)
    {
        return _db.ExecuteQueryAsync<BoPhanDto>(Sql("GetList"), parameters:
        [
            new SqlParameter("@Keyword", SqlDbType.NVarChar, -1) { Value = (object?)keyword ?? DBNull.Value }
        ]);
    }

    public Task<BoPhanDto?> GetDetailAsync(string maBoPhan)
    {
        return _db.ExecuteSingleAsync<BoPhanDto>(Sql("GetDetail"), parameters: [Key(maBoPhan)]);
    }

    public Task<int> InsertAsync(BoPhanInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Insert"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(BoPhanInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Update"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> DeleteAsync(string maBoPhan, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Key(maBoPhan)], connection: uow.Connection, transaction: uow.Transaction);
    }
}
