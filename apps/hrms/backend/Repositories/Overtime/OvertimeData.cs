using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.Overtime;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.Overtime;

internal sealed record OvertimeScope(bool Global, bool Hod, string? Employee);

public sealed class OvertimeData(IDbHelper db)
{
    internal Task<List<OvertimeDto>> ReadAsync(OvertimeScope scope, long? id, OvertimeFilterInput input,
        long offset, int take, CancellationToken ct) =>
        db.ExecuteReaderAsync(Sql("Read"), reader => reader.MapToListAsync<OvertimeDto>(ct), parameters:
        [
            .. ScopeParameters(scope), P("@Id", SqlDbType.BigInt, id),
            P("@Employee", SqlDbType.Char, input.MaNhanVien?.Trim(), 6),
            P("@Department", SqlDbType.Char, input.MaBoPhan?.Trim(), 2),
            P("@Type", SqlDbType.Char, input.LoaiTangCa, 2),
            P("@Status", SqlDbType.NVarChar, input.TrangThai?.Trim(), 20),
            P("@From", SqlDbType.Date, input.TuNgay), P("@To", SqlDbType.Date, input.DenNgay),
            P("@Offset", SqlDbType.BigInt, offset), P("@Take", SqlDbType.Int, take)
        ], cancellationToken: ct);

    internal Task<OvertimeSourceDto?> ReadSupplementalSourceAsync(OvertimeScope scope,
        OvertimeSourceInput input, CancellationToken ct) =>
        db.ExecuteReaderAsync(Sql("SupplementalSource"), reader => reader.MapToSingleAsync<OvertimeSourceDto>(ct),
            parameters:
            [
                .. ScopeParameters(scope), P("@Id", SqlDbType.BigInt, input.ChamCongNgayId),
                P("@KyChamCongId", SqlDbType.BigInt, input.KyChamCongId),
                P("@Employee", SqlDbType.Char, input.MaNhanVien?.Trim(), 6),
                P("@WorkDate", SqlDbType.Date, input.NgayChamCong)
            ], cancellationToken: ct);

    internal Task<OvertimeDto?> CreateDraftAsync(OvertimeDraftInput input, string type, string employee,
        string actorEmployee, string actor, string activeStatus, DateTime localNow,
        byte[] requestHash, IUnitOfWorks uow, CancellationToken ct) =>
        db.ExecuteReaderAsync(Sql("CreateDraft"), reader => reader.MapToSingleAsync<OvertimeDto>(ct), parameters:
        [
            P("@KyChamCongId", SqlDbType.BigInt, input.KyChamCongId),
            P("@PhanCongCaId", SqlDbType.BigInt, input.PhanCongCaId),
            P("@WorkDate", SqlDbType.Date, input.NgayLamViec),
            P("@Employee", SqlDbType.Char, employee, 6),
            P("@ActorEmployee", SqlDbType.Char, actorEmployee, 6),
            P("@Actor", SqlDbType.NVarChar, actor, 20),
            P("@Type", SqlDbType.Char, type, 2),
            P("@ActiveEmployeeStatus", SqlDbType.Char, activeStatus, 1),
            P("@Start", SqlDbType.DateTime, input.TuNgay), P("@End", SqlDbType.DateTime, input.DenNgay),
            P("@Reason", SqlDbType.NVarChar, input.LyDoTangCa?.Trim(), 2000),
            P("@Today", SqlDbType.Date, localNow.Date), P("@Now", SqlDbType.DateTime, localNow),
            P("@RequestKey", SqlDbType.UniqueIdentifier, input.RequestKey),
            P("@RequestHash", SqlDbType.Binary, requestHash, 32)
        ], connection: uow.Connection, transaction: uow.Transaction, cancellationToken: ct);

    private static SqlParameter[] ScopeParameters(OvertimeScope scope) =>
    [
        P("@Global", SqlDbType.Bit, scope.Global), P("@Hod", SqlDbType.Bit, scope.Hod),
        P("@ActorEmployee", SqlDbType.Char, scope.Employee, 6)
    ];

    private static string Sql(string operation) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.Overtime.Overtime_{operation}.sql");

    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Size = size, Value = value ?? DBNull.Value };
}
