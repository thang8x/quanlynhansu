using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BangChamCongNgay;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BangChamCongNgay;

public sealed class BangChamCongNgayData(IDbHelper db)
{
    private const string SelectById = "SELECT * FROM dbo.BangTongHopCongNgay WHERE Id = @Id;";
    private const string Filter = """
        FROM dbo.BangTongHopCongNgay
        WHERE (@KyChamCongId IS NULL OR KyChamCongId = @KyChamCongId)
          AND (@MaNhanVien IS NULL OR MaNhanVien = @MaNhanVien)
          AND (@NgayChamCong IS NULL OR NgayChamCong = @NgayChamCong)
          AND (@MaBoPhan IS NULL OR MaBoPhan = @MaBoPhan)
        """;
    private const string SelectPage = "SELECT COUNT_BIG(*) " + Filter + " OPTION (RECOMPILE);\n"
        + "SELECT * " + Filter + "\n" + """
        ORDER BY NgayChamCong DESC, MaNhanVien, Id
        OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
        OPTION (RECOMPILE);
        """;

    public Task<BangChamCongNgayDto?> GetDetailAsync(long id, CancellationToken ct) =>
        ReadSingleAsync(SelectById, [P("@Id", SqlDbType.BigInt, id)], ct);

    public Task<BangChamCongNgayPage> GetPageAsync(BangChamCongNgayFilterInput input,
        string? maNhanVien, string? maBoPhan, CancellationToken ct) =>
        db.ExecuteReaderAsync(SelectPage, async reader =>
        {
            await reader.ReadAsync(ct);
            var total = reader.GetInt64(0);
            await reader.NextResultAsync(ct);
            var items = await reader.MapToListAsync<BangChamCongNgayDto>(ct);
            foreach (var item in items)
            {
                TrimCodes(item);
            }

            return new BangChamCongNgayPage(input.PageIndex, input.PageSize, total, items);
        }, parameters:
        [
            P("@KyChamCongId", SqlDbType.BigInt, input.KyChamCongId),
            P("@MaNhanVien", SqlDbType.Char, maNhanVien, 6),
            P("@NgayChamCong", SqlDbType.Date, input.NgayChamCong?.ToDateTime(TimeOnly.MinValue)),
            P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            P("@Offset", SqlDbType.BigInt, (input.PageIndex - 1L) * input.PageSize),
            P("@PageSize", SqlDbType.Int, input.PageSize)
        ], cancellationToken: ct);

    public Task<ChamCongNgayViewPage> GetViewPageAsync(ChamCongNgayFilterInput input,
        string? maBoPhan, string? trangThaiCong, CancellationToken ct) =>
        db.ExecuteReaderAsync(LoadQuery.SqlLoadQuery("HrmsApi.Sql.BangChamCongNgay.ChamCongNgay_GetViewPage.sql"),
            async reader =>
            {
                await reader.ReadAsync(ct);
                var total = reader.GetInt64(0);
                await reader.NextResultAsync(ct);
                var items = await reader.MapToListAsync<ChamCongNgayViewDto>(ct);
                return new ChamCongNgayViewPage(input.PageIndex, input.PageSize, total, items);
            }, parameters:
            [
                P("@KyChamCongId", SqlDbType.BigInt, input.KyChamCongId),
                P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
                P("@TuNgay", SqlDbType.Date, input.TuNgay?.ToDateTime(TimeOnly.MinValue)),
                P("@DenNgay", SqlDbType.Date, input.DenNgay?.ToDateTime(TimeOnly.MinValue)),
                P("@TrangThaiCong", SqlDbType.VarChar, trangThaiCong, 20),
                P("@Offset", SqlDbType.BigInt, (input.PageIndex - 1L) * input.PageSize),
                P("@PageSize", SqlDbType.Int, input.PageSize)
            ], cancellationToken: ct);

    public Task<BangChamCongNgayDto?> UpdateAsync(long id, BangChamCongNgayUpdateInput input,
        string actor, IUnitOfWorks uow, CancellationToken ct) =>
        ReadSingleAsync(LoadQuery.SqlLoadQuery("HrmsApi.Sql.BangChamCongNgay.BangChamCongNgay_Update.sql"),
        [
            P("@Id", SqlDbType.BigInt, id),
            P("@SetGioVao", SqlDbType.Bit, input.NgayGioVaoThucTe.HasValue),
            P("@NgayGioVaoThucTe", SqlDbType.DateTime, input.NgayGioVaoThucTe.Value),
            P("@SetGioRa", SqlDbType.Bit, input.NgayGioRaThucTe.HasValue),
            P("@NgayGioRaThucTe", SqlDbType.DateTime, input.NgayGioRaThucTe.Value),
            P("@SoPhutVaoTre", SqlDbType.Int, input.SoPhutVaoTre),
            P("@SoPhutVeSom", SqlDbType.Int, input.SoPhutVeSom),
            P("@SoPhutLamViec", SqlDbType.Int, input.SoPhutLamViec),
            P("@SoPhutTangCa", SqlDbType.Int, input.SoPhutTangCa),
            P("@SoPhutQuaDem", SqlDbType.Int, input.SoPhutQuaDem),
            P("@UpdatedBy", SqlDbType.NVarChar, actor, 20)
        ], ct, uow);

    private Task<BangChamCongNgayDto?> ReadSingleAsync(string sql, SqlParameter[] parameters,
        CancellationToken ct, IUnitOfWorks? uow = null) =>
        db.ExecuteReaderAsync(sql, async reader =>
        {
            var row = await reader.MapToSingleAsync<BangChamCongNgayDto>(ct);
            if (row != null)
            {
                TrimCodes(row);
            }

            return row;
        }, parameters: parameters, connection: uow?.Connection, transaction: uow?.Transaction,
            cancellationToken: ct);

    private static void TrimCodes(BangChamCongNgayDto row)
    {
        row.MaNhanVien = row.MaNhanVien?.TrimEnd();
        row.MaBoPhan = row.MaBoPhan?.TrimEnd();
        row.MaChucVu = row.MaChucVu?.TrimEnd();
        row.MaCa = row.MaCa?.TrimEnd();
        row.LoaiCa = row.LoaiCa?.TrimEnd();
    }

    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Size = size, Value = value ?? DBNull.Value };
}
