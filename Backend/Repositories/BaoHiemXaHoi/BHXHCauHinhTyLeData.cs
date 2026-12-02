using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BaoHiemXaHoi;

public sealed class BHXHCauHinhTyLeData(IDbHelper db) : IBHXHCauHinhTyLeData
{
    private static string Sql(string operation) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.BaoHiemXaHoi.BHXH_{operation}.sql");
    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };
    private static SqlParameter Rate(string name, decimal value) =>
        new(name, SqlDbType.Decimal) { Precision = 5, Scale = 2, Value = value };

    public Task<BHXHCauHinhTyLePage> GetListAsync(bool? apDung, DateTime? ngay, int pageIndex, int pageSize) =>
        db.ExecuteReaderAsync(Sql("GetList"), async reader =>
        {
            await reader.ReadAsync();
            long total = reader.GetInt64(0);
            await reader.NextResultAsync();
            return new BHXHCauHinhTyLePage { PageIndex = pageIndex, PageSize = pageSize, TotalRecords = total,
                Items = await reader.MapToListAsync<BHXHCauHinhTyLeDto>() };
        }, parameters: [P("@ApDung", SqlDbType.Bit, apDung), P("@Ngay", SqlDbType.Date, ngay),
            P("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize), P("@PageSize", SqlDbType.Int, pageSize)]);

    public Task<BHXHCauHinhTyLeDto?> GetDetailAsync(int maCauHinh) =>
        db.ExecuteSingleAsync<BHXHCauHinhTyLeDto>(Sql("GetDetail"), parameters: [P("@Id", SqlDbType.Int, maCauHinh)]);

    public Task<BHXHCauHinhTyLeDto?> SaveAsync(int? maCauHinh, BHXHCauHinhTyLeInput input, string user, DateTime now) =>
        db.ExecuteSingleAsync<BHXHCauHinhTyLeDto>(Sql(maCauHinh.HasValue ? "Update" : "Insert"), parameters:
        [
            P("@Id", SqlDbType.Int, maCauHinh), P("@TuNgay", SqlDbType.Date, input.TuNgay), P("@DenNgay", SqlDbType.Date, input.DenNgay),
            Rate("@TyLeDNBHXH", input.TyLeDNBHXH), Rate("@TyLeDNBHYT", input.TyLeDNBHYT), Rate("@TyLeDNBHTN", input.TyLeDNBHTN),
            Rate("@TyLeNLDBHXH", input.TyLeNLDBHXH), Rate("@TyLeNLDBHYT", input.TyLeNLDBHYT), Rate("@TyLeNLDBHTN", input.TyLeNLDBHTN),
            P("@GhiChu", SqlDbType.NVarChar, input.GhiChu, BHXHConstants.NoteMaxLength), P("@ApDung", SqlDbType.Bit, input.ApDung),
            P("@User", SqlDbType.NVarChar, user, BHXHConstants.ActorMaxLength), P("@Now", SqlDbType.DateTime, now)
        ]);

    public Task<int> DeleteAsync(int maCauHinh) =>
        db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [P("@Id", SqlDbType.Int, maCauHinh)]);
}
