using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.MasterCode;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.MasterCode;

public class MasterCodeData(IDbHelper db) : IMasterCodeData
{
    private readonly IDbHelper _db = db;

    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.MasterCode.MasterCode_{operation}.sql");
    }

    // Chỉ truyền giá trị bằng parameters, không ghép input vào câu SQL.
    private static SqlParameter Key(string maKey)
    {
        return new("@MaKey", SqlDbType.Char, 5) { Value = maKey };
    }

    private static SqlParameter[] Parameters(MasterCodeInput input)
    {
        return
        [
        Key(input.MaKey),
        // Chưa có độ dài TenGiaTri trong schema được cung cấp; không tự cắt dữ liệu.
        new SqlParameter("@TenGiaTri", SqlDbType.NVarChar, -1) { Value = input.TenGiaTri }
    ];
    }

    public Task<List<MasterCodeDto>> GetListAsync(string phanLoai, string? keyword)
    {
        return _db.ExecuteQueryAsync<MasterCodeDto>(Sql("GetList"), parameters:
        [
            new SqlParameter("@PhanLoai", SqlDbType.VarChar, 2) { Value = phanLoai },
            new SqlParameter("@Keyword", SqlDbType.NVarChar, -1) { Value = (object?)keyword ?? DBNull.Value }
        ]);
    }

    public Task<MasterCodeDto?> GetDetailAsync(string maKey)
    {
        return _db.ExecuteSingleAsync<MasterCodeDto>(Sql("GetDetail"), parameters: [Key(maKey)]);
    }

    public Task<int> InsertAsync(MasterCodeInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Insert"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(MasterCodeInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Update"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> DeleteAsync(string maKey, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Key(maKey)], connection: uow.Connection, transaction: uow.Transaction);
    }
}
