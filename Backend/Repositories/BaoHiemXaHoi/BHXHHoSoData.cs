using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BaoHiemXaHoi;

public sealed class BHXHHoSoData(IDbHelper db)
{
    // No employee row returns null; an employee without a record returns false.
    public Task<bool?> KiemTraHoSoAsync(string maNV, CancellationToken ct) =>
        db.ExecuteReaderAsync<bool?>(Sql("KiemTraHoSo"), async reader =>
            await reader.ReadAsync(ct) ? reader.GetBoolean(0) : null,
            parameters: [MaNV(maNV)], cancellationToken: ct);

    public Task<BHXHHoSoPage> GetPageAsync(string? maNV, int pageIndex, int pageSize, CancellationToken ct) =>
        db.ExecuteReaderAsync(Sql("GetPage"), async reader =>
        {
            await reader.ReadAsync(ct);
            long total = reader.GetInt64(0);
            await reader.NextResultAsync(ct);
            return new BHXHHoSoPage(pageIndex, pageSize, total, await reader.MapToListAsync<BHXHHoSoDto>(ct));
        }, parameters:
        [
            MaNV(maNV),
            Parameter("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize),
            Parameter("@PageSize", SqlDbType.Int, pageSize)
        ], cancellationToken: ct);

    public Task<int> SaveAsync(string maNV, BHXHToKhaiInput input, string? soSo, bool create, string actor, DateTime now) =>
        db.ExecuteScalarAsync<int>(Sql(create ? "Insert" : "Update"), parameters:
        [
            MaNV(maNV), Parameter("@DangKyMoi", SqlDbType.Bit, input.DangKyLanDau),
            Parameter("@SoSoBHXH", SqlDbType.VarChar, soSo, 15),
            Parameter("@MaSoThueCaNhan", SqlDbType.VarChar, input.MaSoThueCaNhan?.Trim(), 15),
            Parameter("@MaTheBHYT", SqlDbType.VarChar, input.MaTheBHYT?.Trim(), 15),
            Parameter("@MaNoiKhamChuaBenh", SqlDbType.VarChar, input.MaNoiKhamChuaBenh?.Trim(), 10),
            Parameter("@TenNoiKhamChuaBenh", SqlDbType.NVarChar, input.TenNoiKhamChuaBenh?.Trim(), 255),
            Date("@NgayThamGiaCoQuan", input.NgayThamGiaCoQuan),
            Parameter("@CoQuanCapBaoHiemXaHoi", SqlDbType.NChar, input.CoQuanCapBaoHiemXaHoi?.Trim(), 100),
            Parameter("@TinhThanhPho", SqlDbType.Char, input.TinhThanhPho?.Trim(), 5),
            Date("@NgayLapToKhai", input.NgayLapToKhai), Actor(actor), Now(now)
        ]);

    public Task<int> ChotSoAsync(string maNV, BHXHChotSoInput input, string actor, DateTime now) =>
        db.ExecuteScalarAsync<int>(Sql("ChotSo"), parameters:
        [
            MaNV(maNV), Date("@NgayChotSoBHXH", input.NgayChotSoBHXH), Date("@NgayNghiViec", input.NgayNghiViec),
            Parameter("@SoQuyetDinh", SqlDbType.NVarChar, input.SoQuyetDinh?.Trim(), 50), Actor(actor), Now(now)
        ]);

    public Task<int> CapSoAsync(string maNV, DateOnly ngayCapSo, string actor, DateTime now) =>
        db.ExecuteScalarAsync<int>(Sql("CapSo"), parameters: [MaNV(maNV), Date("@NgayCapSo", ngayCapSo), Actor(actor), Now(now)]);

    public Task<int> DeleteAsync(string maNV) =>
        db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [MaNV(maNV)]);

    private static string Sql(string operation) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.BaoHiemXaHoi.BHXHHoSo_{operation}.sql");

    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };

    private static SqlParameter Date(string name, DateOnly? value) =>
        Parameter(name, SqlDbType.Date, value?.ToDateTime(TimeOnly.MinValue));

    private static SqlParameter MaNV(string? maNV) => Parameter("@MaNV", SqlDbType.Char, maNV, 6);
    private static SqlParameter Actor(string actor) => Parameter("@Actor", SqlDbType.NVarChar, actor, BHXHConstants.ActorMaxLength);
    private static SqlParameter Now(DateTime now) => Parameter("@Now", SqlDbType.DateTime, now);
}
