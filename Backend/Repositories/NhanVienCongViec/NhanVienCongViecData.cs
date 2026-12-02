using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.NhanVienCongViec;
using Microsoft.Data.SqlClient;
namespace HrmsApi.Repositories.NhanVienCongViec;

public class NhanVienCongViecData(IDbHelper db) : INhanVienCongViecData
{
    private static string Sql(string operation) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.NhanVienCongViec.NhanVienCongViec_{operation}.sql");
    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Size = size, Value = value ?? DBNull.Value };
    private static SqlParameter[] Parameters(NhanVienCongViecInput input, string userName) =>
    [
        P("@MaNhanVien", SqlDbType.Char, input.MaNhanVien, 6),
        P("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2),
        P("@MaChucVu", SqlDbType.Char, input.MaChucVu, 4),
        P("@NgayBoNhiem", SqlDbType.Date, input.NgayBoNhiem),
        P("@NgayKetThuc", SqlDbType.Date, input.NgayKetThuc),
        P("@MaNhanVienQuanLy", SqlDbType.Char, input.MaNhanVienQuanLy, 6),
        P("@IsActive", SqlDbType.Bit, input.IsActive),
        P("@UserName", SqlDbType.NVarChar, userName, 20)
    ];
    public Task<List<NhanVienCongViecDto>> GetListAsync(string? maNhanVien, bool? isActive) =>
        db.ExecuteQueryAsync<NhanVienCongViecDto>(Sql("GetList"), parameters:
        [P("@MaNhanVien", SqlDbType.Char, maNhanVien, 6), P("@IsActive", SqlDbType.Bit, isActive)]);
    public Task<NhanVienCongViecDto?> GetDetailAsync(long id) =>
        db.ExecuteSingleAsync<NhanVienCongViecDto>(Sql("GetDetail"), parameters: [P("@Id", SqlDbType.BigInt, id)]);
    public Task<NhanVienCongViecDto?> InsertAsync(NhanVienCongViecInput input, string userName, IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<NhanVienCongViecDto>(Sql("Insert"), parameters: Parameters(input, userName), connection: uow.Connection, transaction: uow.Transaction);
    public Task<NhanVienCongViecDto?> UpdateAsync(long id, NhanVienCongViecInput input, string userName, IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<NhanVienCongViecDto>(Sql("Update"), parameters: [P("@Id", SqlDbType.BigInt, id), .. Parameters(input, userName)], connection: uow.Connection, transaction: uow.Transaction);
    public Task<int> DeleteAsync(long id, IUnitOfWorks uow) =>
        db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [P("@Id", SqlDbType.BigInt, id)], connection: uow.Connection, transaction: uow.Transaction);
}
