using K = HrmsApi.Constants.KyChamCongConstants;
using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.KyChamCong;
using Microsoft.Data.SqlClient;
namespace HrmsApi.Repositories.KyChamCong;

public sealed class KyChamCongData(IDbHelper db) : IKyChamCongData
{
    private static string Sql(string op) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.KyChamCong.KyChamCong_{op}.sql");
    private static SqlParameter P(string name, SqlDbType type, object? value, int size=0) => new(name,type) { Size=size,Value=value ?? DBNull.Value };
    private static SqlParameter At(string name, DateTime? value) => new(name,SqlDbType.DateTime2) { Scale=K.TimestampScale,Value=(object?)value ?? DBNull.Value };
    private static SqlParameter[] Fields(KyChamCongDto row) => [
        P("@Id",SqlDbType.BigInt,row.Id),P("@MaKy",SqlDbType.VarChar,row.MaKy,K.PeriodCodeLength),
        P("@Nam",SqlDbType.SmallInt,row.Nam),P("@Thang",SqlDbType.TinyInt,row.Thang),
        P("@TuNgay",SqlDbType.Date,row.TuNgay),P("@DenNgay",SqlDbType.Date,row.DenNgay),
        P("@TrangThai",SqlDbType.Char,row.TrangThai,K.StatusLength),P("@GhiChu",SqlDbType.NVarChar,row.GhiChu,K.NoteMaxLength),
        At("@NgayChot",row.NgayChot),P("@NguoiChot",SqlDbType.VarChar,row.NguoiChot,K.ActorMaxLength),
        At("@NgayKhoa",row.NgayKhoa),P("@NguoiKhoa",SqlDbType.VarChar,row.NguoiKhoa,K.ActorMaxLength),
        At("@CreatedAt",row.CreatedAt),P("@CreatedBy",SqlDbType.VarChar,row.CreatedBy,K.ActorMaxLength),
        At("@UpdatedAt",row.UpdatedAt),P("@UpdatedBy",SqlDbType.VarChar,row.UpdatedBy,K.ActorMaxLength)
    ];
    public Task<List<KyChamCongDto>> GetListAsync(short? nam, byte? thang, string? trangThai) => db.ExecuteQueryAsync<KyChamCongDto>(Sql("GetList"),parameters:[P("@Nam",SqlDbType.SmallInt,nam),P("@Thang",SqlDbType.TinyInt,thang),P("@TrangThai",SqlDbType.Char,trangThai,K.StatusLength)]);
    public Task<KyChamCongDto?> GetDetailAsync(long id, IUnitOfWorks? uow=null) => db.ExecuteSingleAsync<KyChamCongDto>(Sql(uow==null?"GetDetail":"GetForUpdate"),parameters:[P("@Id",SqlDbType.BigInt,id)],connection:uow?.Connection,transaction:uow?.Transaction);
    public async Task<bool> ExistsAsync(string maKy, short nam, byte thang, long? exceptId, IUnitOfWorks uow) =>
        await db.ExecuteScalarAsync<int>(Sql("Exists"),parameters:[P("@MaKy",SqlDbType.VarChar,maKy,K.PeriodCodeLength),P("@Nam",SqlDbType.SmallInt,nam),P("@Thang",SqlDbType.TinyInt,thang),P("@ExceptId",SqlDbType.BigInt,exceptId)],connection:uow.Connection,transaction:uow.Transaction)>0;
    public async Task<bool> EnsureMonthBoundariesAsync(DateTime tuThang, DateTime denThang, IUnitOfWorks uow)
    {
        var returnCode = new SqlParameter("@ReturnValue",SqlDbType.Int) { Direction=ParameterDirection.ReturnValue };
        await db.ExecuteNonQueryAsync(K.BoundaryMonthsProcedure, commandType:CommandType.StoredProcedure,
            parameters:[P("@TuThang",SqlDbType.Date,tuThang),P("@DenThang",SqlDbType.Date,denThang),returnCode], connection:uow.Connection, transaction:uow.Transaction);
        return returnCode.Value is int code && code == K.ProcedureSuccessReturnCode;
    }
    public Task<KyChamCongDto?> InsertAsync(KyChamCongDto row, IUnitOfWorks uow) => db.ExecuteSingleAsync<KyChamCongDto>(Sql("Insert"),parameters:Fields(row),connection:uow.Connection,transaction:uow.Transaction);
    public Task<KyChamCongDto?> UpdateAsync(KyChamCongDto row, string expectedStatus, IUnitOfWorks uow) => db.ExecuteSingleAsync<KyChamCongDto>(Sql("Update"),parameters:[..Fields(row),P("@ExpectedStatus",SqlDbType.Char,expectedStatus,K.StatusLength)],connection:uow.Connection,transaction:uow.Transaction);
    public Task<int> DeleteAsync(long id, string expectedStatus, IUnitOfWorks uow) => db.ExecuteNonQueryAsync(Sql("Delete"),parameters:[P("@Id",SqlDbType.BigInt,id),P("@ExpectedStatus",SqlDbType.Char,expectedStatus,K.StatusLength)],connection:uow.Connection,transaction:uow.Transaction);
}
