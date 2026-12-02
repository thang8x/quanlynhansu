using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.KyLuong;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.KyLuong;

public sealed class KyLuongData(IDbHelper db)
{
    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Size = size, Value = value ?? DBNull.Value };

    public Task<KyLuongDto?> GetAsync(long? id, short? nam, byte? thang, CancellationToken ct,
        IUnitOfWorks? uow = null) =>
        db.ExecuteReaderAsync(uow is null
            ? "SELECT * FROM dbo.KyLuong WHERE (@Id IS NOT NULL AND Id=@Id) OR (@Id IS NULL AND Nam=@Nam AND Thang=@Thang);"
            : "SELECT * FROM dbo.KyLuong WITH (UPDLOCK,HOLDLOCK) WHERE Id=@Id;",
            reader => reader.MapToSingleAsync<KyLuongDto>(ct),
            parameters: [P("@Id", SqlDbType.BigInt, id), P("@Nam", SqlDbType.SmallInt, nam), P("@Thang", SqlDbType.TinyInt, thang)],
            connection: uow?.Connection, transaction: uow?.Transaction, cancellationToken: ct);

    public Task<bool> AttendancePeriodExistsAsync(long id, IUnitOfWorks uow, CancellationToken ct) =>
        db.ExecuteReaderAsync("SELECT Id FROM dbo.KyChamCong WITH (HOLDLOCK) WHERE Id=@Id;",
            async reader => await reader.ReadAsync(ct), parameters: [P("@Id", SqlDbType.BigInt, id)],
            connection: uow.Connection, transaction: uow.Transaction, cancellationToken: ct);

    public Task<KyLuongDto?> SaveAsync(KyLuongDto row, bool create, string expectedStatus,
        IUnitOfWorks uow, CancellationToken ct) =>
        db.ExecuteReaderAsync(LoadQuery.SqlLoadQuery(create
            ? "HrmsApi.Sql.KyLuong.KyLuong_Insert.sql" : "HrmsApi.Sql.KyLuong.KyLuong_Update.sql"),
            reader => reader.MapToSingleAsync<KyLuongDto>(ct), parameters:
            [
                P("@Id", SqlDbType.BigInt, row.Id), P("@Nam", SqlDbType.SmallInt, row.Nam),
                P("@Thang", SqlDbType.TinyInt, row.Thang), P("@KyChamCongId", SqlDbType.BigInt, row.KyChamCongId),
                P("@TienTe", SqlDbType.Char, row.TienTe, 3), P("@TinhTrang", SqlDbType.VarChar, row.TinhTrang, 20),
                P("@LanTinhLuongThu", SqlDbType.Int, row.LanTinhLuongThu),
                P("@NgayTinhLuongGanNhat", SqlDbType.DateTime, row.NgayTinhLuongGanNhat),
                P("@NgayChotLuong", SqlDbType.Date, row.NgayChotLuong),
                P("@NguoiChotLuong", SqlDbType.NVarChar, row.NguoiChotLuong, 20),
                P("@NgayDuyetLuong", SqlDbType.Date, row.NgayDuyetLuong),
                P("@NgayChuyenLuong", SqlDbType.DateTime, row.NgayChuyenLuong),
                new SqlParameter("@CreatedAt", SqlDbType.DateTime2) { Scale = 3, Value = row.CreatedAt },
                P("@CreatedBy", SqlDbType.NVarChar, row.CreatedBy, 100),
                P("@ExpectedStatus", SqlDbType.VarChar, expectedStatus, 20)
            ], connection: uow.Connection, transaction: uow.Transaction, cancellationToken: ct);
}
