using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.MayChamCong;
using Microsoft.Data.SqlClient;
using C=HrmsApi.Constants.MayChamCongConstants;
namespace HrmsApi.Repositories.MayChamCong;

public sealed class MayChamCongRepositories(IDbHelper db) : IMayChamCongRepositories
{
    private static string Sql(string operation) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.MayChamCong.MayChamCong_{operation}.sql");
    private static SqlParameter P(string name, SqlDbType type, object? value, int size=0) => new(name,type) {Size=size,Value=value ?? DBNull.Value};
    private static SqlParameter Key(int id) => P("@MaThietBi",SqlDbType.Int,id);
    private static SqlParameter[] Fields(TaoMayChamCongDto input) => [
        P("@TenThietBi",SqlDbType.NVarChar,input.TenThietBi,C.NameMaxLength),
        P("@DiaDiem",SqlDbType.NVarChar,input.DiaDiem,C.LocationMaxLength),
        P("@LoaiThietBi",SqlDbType.VarChar,input.LoaiThietBi,C.DeviceTypeMaxLength),
        P("@IsActive",SqlDbType.Bit,input.IsActive)
    ];
    public Task<List<MayChamCongDto>> GetAll(IUnitOfWorks uow,string? keyword=null,bool? isActive=null) =>
        db.ExecuteQueryAsync<MayChamCongDto>(Sql("Select"),parameters:[P("@Keyword",SqlDbType.NVarChar,keyword,C.LocationMaxLength),P("@IsActive",SqlDbType.Bit,isActive)],connection:uow.Connection,transaction:uow.Transaction);
    public Task<MayChamCongDto?> GetDetails(int maMayChamCongId,IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<MayChamCongDto>(Sql("Detail"),parameters:[Key(maMayChamCongId)],connection:uow.Connection,transaction:uow.Transaction);
    public Task<MayChamCongDto?> TaoMayChamCongMoi(TaoMayChamCongDto input,DateTime createdAt,IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<MayChamCongDto>(Sql("Insert"),parameters:[..Fields(input),new SqlParameter("@CreatedAt",SqlDbType.DateTime2) {Scale=C.TimestampScale,Value=createdAt}],connection:uow.Connection,transaction:uow.Transaction);
    public Task<MayChamCongDto?> CapNhatMayChamCong(CapNhatMayChamCongDto input,IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<MayChamCongDto>(Sql("Update"),parameters:[Key(input.MaThietBi),..Fields(input)],connection:uow.Connection,transaction:uow.Transaction);
    public Task<MayChamCongDto?> DisableMayChamCong(int maThietBi,IUnitOfWorks uow) =>
        db.ExecuteSingleAsync<MayChamCongDto>(Sql("Disabled"),parameters:[Key(maThietBi),P("@IsActive",SqlDbType.Bit,C.Disabled)],connection:uow.Connection,transaction:uow.Transaction);
}
