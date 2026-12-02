using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.NhanVienNghiPhep;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.NhanVienNghiPhep;

public sealed class NhanVienNghiPhepQueryData(IDbHelper db) : INhanVienNghiPhepQueryData
{
    private static string Sql(string operation) =>
        LoadQuery.SqlLoadQuery($"HrmsApi.Sql.NhanVienNghiPhep.NghiPhep_{operation}.sql");

    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };

    public async Task<ThongKeNghiPhepCuaNhanVienDto> GetStatisticsAsync(
        DateTime tuNgay, DateTime denNgayExclusive, string maNhanVien, string? maBoPhan) =>
        await db.ExecuteSingleAsync<ThongKeNghiPhepCuaNhanVienDto>(Sql("Statistics"), parameters:
        [
            P("@TuNgay", SqlDbType.DateTime, tuNgay),
            P("@DenNgayExclusive", SqlDbType.DateTime, denNgayExclusive),
            P("@MaNhanVien", SqlDbType.Char, maNhanVien, 6),
            P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            P("@TaoMoi", SqlDbType.Char, NghiPhepConstants.New, 1),
            P("@DaDuyet", SqlDbType.Char, NghiPhepConstants.Approved, 1),
            P("@Huy", SqlDbType.Char, NghiPhepConstants.Cancelled, 1)
        ]) ?? new();

    public async Task<LichSuNhanVienNghiPhepPage> GetHistoryAsync(int thang, int nam, string? maBoPhan, string? maNhanVien, string? tinhTrang, int pageIndex, int pageSize)
    {
        // Invalid month/year previously matched no rows; retain that behavior without date-function scans.
        DateTime? from = thang is >= 1 and <= 12 && nam is >= 1 and <= 9999 ? new DateTime(nam, thang, 1) : null;
        DateTime? to = from.HasValue ? (nam == 9999 && thang == 12 ? DateTime.MaxValue : from.Value.AddMonths(1)) : null;
        SqlParameter[] Parameters() =>
        [
            P("@TuNgay", SqlDbType.DateTime2, from),
            P("@DenNgayExclusive", SqlDbType.DateTime2, to),
            P("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            P("@MaNhanVien", SqlDbType.Char, maNhanVien, 6),
            P("@TinhTrang", SqlDbType.Char, tinhTrang, 1),
            P("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize),
            P("@PageSize", SqlDbType.Int, pageSize)
        ];
        return await db.ExecuteReaderAsync(Sql("HistoryCount") + "\n" + Sql("History"), async reader =>
        {
            await reader.ReadAsync();
            long total = reader.GetInt64(0);
            await reader.NextResultAsync();
            return new LichSuNhanVienNghiPhepPage
            {
                PageIndex = pageIndex,
                PageSize = pageSize,
                TotalRecords = total,
                Items = await reader.MapToListAsync<LichSuNhanVienNghiPhepDto>()
            };
        }, parameters: Parameters());
    }
}
