using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.NgayLe;
using Microsoft.Data.SqlClient;
namespace HrmsApi.Repositories.NgayLe;

public sealed class NgayLeData(IDbHelper db) : INgayLeData
{
    private static string Sql(string operation) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.NgayLe.NgayLe_{operation}.sql");
    private static SqlParameter P(string name, SqlDbType type, object? value, int size=0) => new(name,type) { Value=value ?? DBNull.Value, Size=size };
    public Task<List<NgayLeDto>> GetListAsync(short? nam, string? loaiNgayLe, bool? trangThai, string? keyword) =>
        db.ExecuteQueryAsync<NgayLeDto>(Sql("GetList"), parameters:[P("@Nam",SqlDbType.SmallInt,nam), P("@LoaiNgayLe",SqlDbType.Char,loaiNgayLe,1),P("@TrangThai",SqlDbType.Bit,trangThai),P("@Keyword",SqlDbType.NVarChar,keyword,150)]);
    public Task<NgayLeDto?> GetDetailAsync(long id) => db.ExecuteSingleAsync<NgayLeDto>(Sql("GetDetail"), parameters:[P("@Id",SqlDbType.BigInt,id)]);
    public Task<NgayLeDto?> SaveAsync(long? id, NgayLeInput input, string user, DateTime now) =>
        db.ExecuteSingleAsync<NgayLeDto>(Sql(id.HasValue ? "Update" : "Insert"), parameters:[
            P("@Id",SqlDbType.BigInt,id),P("@TenNgayLe",SqlDbType.NVarChar,input.TenNgayLe,150),
            P("@TuNgay",SqlDbType.Date,input.TuNgay),P("@DenNgay",SqlDbType.Date,input.DenNgay),
            P("@Nam",SqlDbType.SmallInt,input.Nam),P("@LoaiNgayLe",SqlDbType.Char,input.LoaiNgayLe,1),
            P("@GhiChu",SqlDbType.NVarChar,input.GhiChu,500),P("@TrangThai",SqlDbType.Bit,input.TrangThai),
            P("@User",SqlDbType.NVarChar,user,50),new SqlParameter("@Now",SqlDbType.DateTime2) { Scale=7,Value=now }
        ]);
    public Task<int> DeleteAsync(long id) => db.ExecuteNonQueryAsync(Sql("Delete"), parameters:[P("@Id",SqlDbType.BigInt,id)]);
}
