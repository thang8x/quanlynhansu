using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.CauHinhPhuCapChucVu;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.CauHinhPhuCapChucVu;

public class CauHinhPhuCapChucVuData(IDbHelper db) : ICauHinhPhuCapChucVuData
{
    private static string Sql(string operation)
        => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.CauHinhPhuCapChucVu.CauHinhPhuCapChucVu_{operation}.sql");

    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0)
        => new(name, type) { Value = value ?? DBNull.Value, Size = size };

    private static SqlParameter[] Fields(CauHinhPhuCapChucVuInput input)
        => [
            P("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2),
            P("@MaChucVu", SqlDbType.Char, input.MaChucVu, 4),
            P("@MaPhuCap", SqlDbType.Char, input.MaPhuCap, 5),
            P("@LoaiApDung", SqlDbType.Char, input.LoaiApDung, 1),
            new("@SoTien", SqlDbType.Decimal) { Value = input.SoTien, Precision = 18, Scale = 2 },
            new("@TyLe", SqlDbType.Decimal) { Value = input.TyLe, Precision = 8, Scale = 4 },
            P("@MucTinh", SqlDbType.Char, input.MucTinh, 1),
            P("@BatBuoc", SqlDbType.Bit, input.BatBuoc),
            P("@IsActive", SqlDbType.Bit, input.IsActive),
            P("@NgayHieuLuc", SqlDbType.Date, input.NgayHieuLuc),
            P("@NgayHetHieuLuc", SqlDbType.Date, input.NgayHetHieuLuc),
            P("@GhiChu", SqlDbType.NVarChar, input.GhiChu, 500)
        ];

    public Task<List<CauHinhPhuCapChucVuDto>> GetListAsync(string? keyword)
        => db.ExecuteQueryAsync<CauHinhPhuCapChucVuDto>(Sql("GetList"),
            parameters: [P("@Keyword", SqlDbType.NVarChar, string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim(), -1)]);

    public Task<CauHinhPhuCapChucVuDto?> GetDetailAsync(long id)
        => db.ExecuteSingleAsync<CauHinhPhuCapChucVuDto>(Sql("GetDetail"),
            parameters: [P("@Id", SqlDbType.BigInt, id)]);

    public Task<List<CauHinhPhuCapChucVuDto>> GetByDepartmentAsync(string maBoPhan)
        => db.ExecuteQueryAsync<CauHinhPhuCapChucVuDto>(Sql("GetByDepartment"),
            parameters: [P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2)]);

    public Task<List<CauHinhPhuCapChucVuDto>> GetByPositionAsync(string maChucVu)
        => db.ExecuteQueryAsync<CauHinhPhuCapChucVuDto>(Sql("GetByPosition"),
            parameters: [P("@MaChucVu", SqlDbType.Char, maChucVu, 4)]);

    public Task<List<CauHinhPhuCapChucVuDto>> ApplyHopDongAsync(string maBoPhan, string maChucVu, DateTime ngayApDung)
        => db.ExecuteQueryAsync<CauHinhPhuCapChucVuDto>(Sql("ApplyHopDong"),
            parameters: [
                P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
                P("@MaChucVu", SqlDbType.Char, maChucVu, 4),
                P("@NgayApDung", SqlDbType.Date, ngayApDung)
            ]);

    public Task<long> InsertAsync(CauHinhPhuCapChucVuInput input, string user, IUnitOfWorks uow)
        => db.ExecuteScalarAsync<long>(Sql("Insert"),
            parameters: [.. Fields(input), P("@User", SqlDbType.VarChar, user, 50)],
            connection: uow.Connection, transaction: uow.Transaction);

    public Task<int> UpdateAsync(CauHinhPhuCapChucVuInput input, string user, IUnitOfWorks uow)
        => db.ExecuteScalarAsync<int>(Sql("Update"),
            parameters: [P("@Id", SqlDbType.BigInt, input.Id), .. Fields(input), P("@User", SqlDbType.VarChar, user, 50)],
            connection: uow.Connection, transaction: uow.Transaction);

    public Task<int> DeleteAsync(long id, IUnitOfWorks uow)
        => db.ExecuteScalarAsync<int>(Sql("Delete"),
            parameters: [P("@Id", SqlDbType.BigInt, id)],
            connection: uow.Connection, transaction: uow.Transaction);
}
