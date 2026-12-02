using System.Data;
using Microsoft.Data.SqlClient;
using System.Data.Common;
using HrmsApi.Common;
using HrmsApi.Dto.DoiSoat;

namespace HrmsApi.Repositories.DoiSoatCong;

public class DoiSoatCongData(IDbHelper db, IAdoNetExecute adoNet) : IDoiSoatCongData
{
    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0)
    {
        return new SqlParameter(name, type) { Value = value ?? DBNull.Value, Size = size };
    }

    /**
     * Lay du lieu chuan bi doi soat
     * */
    public async Task<DuLieuChuanBiDoiSoat> GetDuLieuChuanBiDoiSoatAsync(int month, int thang, CancellationToken ct)
    {
        string spDoiSoatCong = "spKiemTraDuLieu";

        return await db.ExecuteReaderAsync(spDoiSoatCong,async reader =>
        {
            if (await reader.ReadAsync(ct))
            {
                return new DuLieuChuanBiDoiSoat
                {
                    SoCaPhanCong = reader.GetInt32(0),
                    SoCongLog = reader.GetInt32(1),
                    SoDonNghiPhep = reader.GetInt32(2),
                    NghiLe = reader.GetInt32(3),
                    TangCa = reader.GetInt32(4),
                    SoNhanVien = reader.GetInt32(5)
                };
            }
            else
            {
                return new DuLieuChuanBiDoiSoat();
            }
        }, commandType: CommandType.StoredProcedure,new[] { P("@Thang", SqlDbType.Int, thang), P("@Nam", SqlDbType.Int, month) });
    }

    public Task<List<PhanCongChongCheoDto>> GetPhanCongChongCheoAsync(long kyChamCongId, CancellationToken ct)
    {
        return adoNet.QueryAsync<PhanCongChongCheoDto>(
            "dbo.sp_DoiSoatCong_KiemTraPhanCong",
            [P("@KyChamCongId", SqlDbType.BigInt, kyChamCongId)],
            cancellationToken: ct);
    }

    private static string Sql(string operation) =>
        LoadQuery.SqlLoadQuery($"HrmsApi.Sql.DoiSoatChotCong.DSC_{operation}.sql");

    private static SqlParameter RunId(long id) => P("@DoiSoatCongId", SqlDbType.BigInt, id);

    public async Task<TaoKyDoiSoatCongResult> TaoKyDoiSoatCongAsync(string maBoPhan, int thang, int nam, CancellationToken ct)
    {
        var (result, msg) = await ExecuteWithOutputAsync("dbo.spTaoKyDoiSoatCong", ct,
            P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            P("@Thang", SqlDbType.Int, thang),
            P("@Nam", SqlDbType.Int, nam));
        return new(result, msg);
    }

    public async Task<KiemTraCongRunResult> KiemTraCongTheoKyAsync(long kyChamCongId, string createdBy,
        string maTinhTrangNghiPhepDuyet, string? trangThaiKyBiChan, bool choPhepDuLieuCu, CancellationToken ct)
    {
        var (execution, _) = await EvaluateAsync("CHECK", kyChamCongId, createdBy, ct,
        [
            P("@MaTinhTrangNghiPhepDuyet", SqlDbType.Char, maTinhTrangNghiPhepDuyet, 1),
            P("@TrangThaiKyBiChan", SqlDbType.VarChar, trangThaiKyBiChan, 20),
            P("@ChoPhepDuLieuCu", SqlDbType.Bit, choPhepDuLieuCu)
        ]);
        return execution;
    }

    public async Task<KiemTraChotCongDto> GetKiemTraChotCongAsync(long kyChamCongId, string actor, CancellationToken ct)
    {
        var (execution, preview) = await EvaluateAsync("PREVIEW", kyChamCongId, actor, ct, []);
        return preview ?? throw new BusinessException(execution.Msg);
    }

    public async Task<KiemTraCongRunResult> VerifyAndSaveCloseCheckAsync(long kyChamCongId, string actor, IUnitOfWorks uow)
    {
        var (execution, _) = await EvaluateAsync("CLOSE", kyChamCongId, actor, CancellationToken.None, [], uow);
        return execution;
    }

    private async Task<(KiemTraCongRunResult, KiemTraChotCongDto?)> EvaluateAsync(string mode, long periodId,
        string actor, CancellationToken ct, SqlParameter[] inputs, IUnitOfWorks? uow = null)
    {
        var result = new SqlParameter("@Result", SqlDbType.Int) { Direction = ParameterDirection.Output };
        var msg = new SqlParameter("@Msg", SqlDbType.NVarChar, 500) { Direction = ParameterDirection.Output };
        // Khi chốt, dùng kết nối và giao dịch của kỳ để giữ khóa đến lúc cập nhật trạng thái.
        var preview = await db.ExecuteReaderAsync("dbo.sp_KiemTraCong_TheoKy",
            reader => mode == "PREVIEW" && reader.FieldCount > 0
                ? reader.MapToSingleAsync<KiemTraChotCongDto>(ct)
                : Task.FromResult<KiemTraChotCongDto?>(null),
            CommandType.StoredProcedure,
            [
                P("@KyChamCongId", SqlDbType.BigInt, periodId),
                P("@CreatedBy", SqlDbType.NVarChar, actor, 20),
                P("@Mode", SqlDbType.VarChar, mode, 10),
                .. inputs, result, msg
            ], uow?.Connection, uow?.Transaction, ct);

        // SQL Server chỉ gán tham số OUTPUT sau khi đóng bộ đọc dữ liệu.
        if (result.Value is not int code || msg.Value is not string message)
            throw new InvalidOperationException("sp_KiemTraCong_TheoKy returned incomplete output.");

        return (new KiemTraCongRunResult(code, message), preview);
    }

    private async Task<(int Result, string Msg)> ExecuteWithOutputAsync(string procedure, CancellationToken ct,
        params SqlParameter[] inputs)
    {
        var result = new SqlParameter("@Result", SqlDbType.Int) { Direction = ParameterDirection.Output };
        var msg = new SqlParameter("@Msg", SqlDbType.NVarChar, 100) { Direction = ParameterDirection.Output };

        // ExecuteProcedureAsync closes the reader before these output values are read.
        await adoNet.ExecuteProcedureAsync(procedure, [.. inputs, result, msg], cancellationToken: ct);

        if (result.Value is not int code || msg.Value is not string message || string.IsNullOrWhiteSpace(message))
            throw new InvalidOperationException($"{procedure} returned incomplete output.");

        return (code, message);
    }

    public Task<KiemTraCongResult> GetKetQuaKiemTraCongAsync(long kyChamCongId, DoiSoatPageInput input, CancellationToken ct) =>
        db.ExecuteReaderAsync(Sql("ReadKiemTraCong"), async reader =>
        {
            var summary = await reader.MapToSingleAsync<KiemTraCongTongHopDto>(ct);
            await reader.NextResultAsync(ct);
            var page = await MapPageAsync<KiemTraCongChiTietDto>(reader, input, ct);
            return new KiemTraCongResult(summary, page);
        }, parameters: PageParameters(input, P("@KyChamCongId", SqlDbType.BigInt, kyChamCongId)), cancellationToken: ct);

    public Task<List<DoiSoatRuleDto>> GetRulesAsync(bool? kichHoat, CancellationToken ct) =>
        db.ExecuteReaderAsync(Sql("ReadRules"), reader => reader.MapToListAsync<DoiSoatRuleDto>(ct),
            parameters: [P("@KichHoat", SqlDbType.Bit, kichHoat)], cancellationToken: ct);

    public Task<DoiSoatPage<DoiSoatRunDto>> GetRunsAsync(DoiSoatRunFilter input, CancellationToken ct) =>
        ReadPageAsync<DoiSoatRunDto>("ReadRuns", input, ct,
            P("@KyChamCongId", SqlDbType.BigInt, input.KyChamCongId),
            P("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2),
            P("@PhamVi", SqlDbType.VarChar, input.PhamVi, 15),
            P("@TrangThai", SqlDbType.VarChar, input.TrangThai, 20),
            P("@DaChot", SqlDbType.Bit, input.DaChot));

    public Task<DoiSoatRunDetail?> GetRunAsync(long id, CancellationToken ct) =>
        db.ExecuteReaderAsync<DoiSoatRunDetail?>(Sql("ReadRun"), async reader =>
        {
            var run = await reader.MapToSingleAsync<DoiSoatRunDto>(ct);
            if (run is null)
            {
                return null;
            }

            await reader.NextResultAsync(ct);
            return new(run, await reader.MapToListAsync<DoiSoatIssueCount>(ct));
        }, parameters: [RunId(id)], cancellationToken: ct);

    public Task<DoiSoatPage<DoiSoatIssueDto>> GetIssuesAsync(long id, DoiSoatIssueFilter input, CancellationToken ct) =>
        ReadPageAsync<DoiSoatIssueDto>("ReadIssues", input, ct,
            RunId(id),
            P("@MaNhanVien", SqlDbType.Char, input.MaNhanVien, 6),
            P("@MaBoPhan", SqlDbType.Char, input.MaBoPhan, 2),
            P("@TuNgay", SqlDbType.Date, input.TuNgay?.ToDateTime(TimeOnly.MinValue)),
            P("@DenNgay", SqlDbType.Date, input.DenNgay?.ToDateTime(TimeOnly.MinValue)),
            P("@MaQuyTac", SqlDbType.VarChar, input.MaQuyTac, 20),
            P("@TrangThai", SqlDbType.VarChar, input.TrangThai, 20),
            P("@MucDo", SqlDbType.VarChar, input.MucDo, 15),
            P("@OnlyBlocking", SqlDbType.Bit, input.OnlyBlocking));

    public Task<DoiSoatPage<DoiSoatExceptionDto>> GetExceptionsAsync(long id, DoiSoatPageInput input, CancellationToken ct) =>
        ReadPageAsync<DoiSoatExceptionDto>("ReadExceptions", input, ct, RunId(id));

    public Task<DoiSoatPage<DoiSoatAuditDto>> GetHistoryAsync(long id, DoiSoatPageInput input, CancellationToken ct) =>
        ReadPageAsync<DoiSoatAuditDto>("ReadHistory", input, ct, RunId(id));

    // Count and page use one database round trip. A page beyond the end still returns the total.
    private Task<DoiSoatPage<T>> ReadPageAsync<T>(string operation, DoiSoatPageInput input, CancellationToken ct,
        params SqlParameter[] filters) where T : new() =>
        db.ExecuteReaderAsync(Sql(operation), reader => MapPageAsync<T>(reader, input, ct),
            parameters: PageParameters(input, filters), cancellationToken: ct);

    private static async Task<DoiSoatPage<T>> MapPageAsync<T>(DbDataReader reader, DoiSoatPageInput input,
        CancellationToken ct) where T : new()
    {
        await reader.ReadAsync(ct);
        long total = reader.GetInt64(0);
        await reader.NextResultAsync(ct);
        return new(input.PageIndex, input.PageSize, total, await reader.MapToListAsync<T>(ct));
    }

    private static SqlParameter[] PageParameters(DoiSoatPageInput input, params SqlParameter[] filters) =>
        [
            .. filters,
            P("@Offset", SqlDbType.BigInt, ((long)input.PageIndex - 1) * input.PageSize),
            P("@PageSize", SqlDbType.Int, input.PageSize)
        ];
}
