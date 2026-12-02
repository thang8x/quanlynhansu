using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.DanhMucPhuCap;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.DanhMucPhuCap;

public class DanhMucPhuCapData(IDbHelper db) : IDanhMucPhuCapData
{
    private readonly IDbHelper _db = db;

    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.DanhMucPhuCap.DanhMucPhuCap_{operation}.sql");
    }

    // Chỉ truyền giá trị bằng parameters, không ghép input vào câu SQL.
    private static SqlParameter Key(string maPhuCap)
    {
        return new("@MaPhuCap", SqlDbType.Char, 5) { Value = maPhuCap };
    }

    private static SqlParameter[] Parameters(DanhMucPhuCapInput input)
    {
        return
        [
        Key(input.MaPhuCap),
        new SqlParameter("@TenPhuCap", SqlDbType.NVarChar, 100) { Value = input.TenPhuCap },
        new SqlParameter("@LoaiTinh", SqlDbType.Char, 1) { Value = input.LoaiTinh },
        new SqlParameter("@DonViThoiGian", SqlDbType.Int) { Value = input.DonViThoiGian }
    ];
    }

    public Task<List<DanhMucPhuCapDto>> GetListAsync(string? keyword)
    {
        return _db.ExecuteQueryAsync<DanhMucPhuCapDto>(Sql("GetList"), parameters:
        [
            new SqlParameter("@Keyword", SqlDbType.NVarChar, -1) { Value = (object?)keyword ?? DBNull.Value }
        ]);
    }

    public Task<DanhMucPhuCapDto?> GetDetailAsync(string maPhuCap)
    {
        return _db.ExecuteSingleAsync<DanhMucPhuCapDto>(Sql("GetDetail"), parameters: [Key(maPhuCap)]);
    }

    public Task<int> InsertAsync(DanhMucPhuCapInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Insert"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(DanhMucPhuCapInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Update"), parameters: Parameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> DeleteAsync(string maPhuCap, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Key(maPhuCap)], connection: uow.Connection, transaction: uow.Transaction);
    }
}
