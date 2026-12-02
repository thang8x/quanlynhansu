using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DiMuonVeSom;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.DiMuonVeSom;

public sealed class DiMuonVeSomData(IDbHelper db, IConfiguration configuration) : IDiMuonVeSomData
{
    private static string Sql(string name) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.DiMuonVeSom.DiMuonVeSom_{name}.sql");
    private static string Like(string value) => "%" + value.Replace("~", "~~").Replace("%", "~%")
        .Replace("_", "~_").Replace("[", "~[") + "%";

    private SqlCommand Command(SqlConnection connection, DiMuonVeSomFilter filter, string text)
    {
        var command = new SqlCommand(text, connection)
        { CommandTimeout = configuration.GetValue<int?>(DatabaseDefaults.CommandTimeoutKey) ?? DatabaseDefaults.CommandTimeoutSeconds };
        command.Parameters.AddRange([
            new SqlParameter("@TuNgay", SqlDbType.Date) { Value = new DateTime(filter.Nam, filter.Thang, 1) },
            new SqlParameter("@DenNgay", SqlDbType.Date) { Value = new DateTime(filter.Nam, filter.Thang, 1).AddMonths(1) },
            new SqlParameter("@Ten", SqlDbType.NVarChar, 202) { Value = filter.Ten == null ? DBNull.Value : Like(filter.Ten) },
            new SqlParameter("@MaBoPhan", SqlDbType.Char, 2) { Value = (object?)filter.MaBoPhan ?? DBNull.Value }
        ]);
        return command;
    }

    private static string Order => " ORDER BY [MaBoPhan], [MaNhanVien], [NgayChamCong], [MaCa], [GioVao], [GioRa], [DiTre], [VeSom], [TinhTrang]";

    public async Task<DiMuonVeSomPage> GetPageAsync(DiMuonVeSomFilter filter, int pageIndex, int pageSize, CancellationToken cancellationToken)
    {
        var where = Sql("Filter");
        var text = "SELECT COUNT_BIG(*) FROM dbo.VwDiMuonVeSom " + where + "; SELECT " + Sql("Columns")
            + " FROM dbo.VwDiMuonVeSom " + where + Order + " OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;";
        await using var connection = await db.CreateConnectionAsync(cancellationToken);
        await using var command = Command(connection, filter, text);
        command.Parameters.Add(new SqlParameter("@Offset", SqlDbType.BigInt) { Value = ((long)pageIndex - 1) * pageSize });
        command.Parameters.Add(new SqlParameter("@PageSize", SqlDbType.Int) { Value = pageSize });
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        await reader.ReadAsync(cancellationToken);
        long total = reader.GetInt64(0);
        await reader.NextResultAsync(cancellationToken);
        return new() { Items = await reader.MapToListAsync<DiMuonVeSomDto>(cancellationToken),
            TotalRecords = total, PageIndex = pageIndex, PageSize = pageSize };
    }

    public async Task<List<DiMuonVeSomDto>> GetExportRowsAsync(DiMuonVeSomFilter filter, int limit, CancellationToken cancellationToken)
    {
        await using var connection = await db.CreateConnectionAsync(cancellationToken);
        await using var command = Command(connection, filter,
            "SELECT TOP (@Limit) " + Sql("Columns") + " FROM dbo.VwDiMuonVeSom " + Sql("Filter") + Order + ";");
        command.Parameters.Add(new SqlParameter("@Limit", SqlDbType.Int) { Value = limit });
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        return await reader.MapToListAsync<DiMuonVeSomDto>(cancellationToken);
    }
}
