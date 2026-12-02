using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.ChucVu;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.ChucVu;

public class ChucVuData(IDbHelper db) : IChucVuData
{
    private readonly IDbHelper _db = db;

    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.ChucVu.ChucVu_{operation}.sql");
    }

    // Chỉ truyền giá trị bằng parameters, không ghép input vào câu SQL.
    private static SqlParameter Key(string maChucVu)
    {
        return new("@MaChucVu", SqlDbType.Char, 4) { Value = maChucVu };
    }

    private static SqlParameter[] Parameters(ChucVuInput input)
    {
        return
        [
        Key(input.MaChucVu),
        new SqlParameter("@MaBoPhan", SqlDbType.Char, 2) { Value = (object?)input.MaBoPhan ?? DBNull.Value },
        new SqlParameter("@TenChucVu", SqlDbType.NVarChar, 50) { Value = input.TenChucVu },
        new SqlParameter("@PhuCapChucVu", SqlDbType.Decimal) { Precision = 12, Scale = 2, Value = (object?)input.PhuCapChucVu ?? DBNull.Value },
        new SqlParameter("@LuongCoBan", SqlDbType.Decimal) { Precision = 12, Scale = 2, Value = (object?)input.LuongCoBan ?? DBNull.Value },
        new SqlParameter("@HeSoLuong", SqlDbType.Decimal) { Precision = 12, Scale = 2, Value = (object?)input.HeSoLuong ?? DBNull.Value }
    ];
    }

    public Task<List<ChucVuDto>> GetListAsync(string? keyword, string? maBoPhan)
    {
        return _db.ExecuteQueryAsync<ChucVuDto>(Sql("GetList"), parameters:
        [
            new SqlParameter("@Keyword", SqlDbType.NVarChar, -1) { Value = (object?)keyword ?? DBNull.Value },
            new SqlParameter("@MaBoPhan", SqlDbType.Char, 2) { Value = (object?)maBoPhan ?? DBNull.Value }
        ]);
    }

    public Task<ChucVuDto?> GetDetailAsync(string maChucVu)
    {
        return _db.ExecuteSingleAsync<ChucVuDto>(Sql("GetDetail"), parameters: [Key(maChucVu)]);
    }

    public Task<int> InsertAsync(ChucVuInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Insert"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(ChucVuInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Update"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> DeleteAsync(string maChucVu, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Key(maChucVu)], connection: uow.Connection, transaction: uow.Transaction);
    }
}
