using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BaoHiemXaHoi;

public sealed class BHXHBienDongData(IDbHelper db)
{
    private static string Sql(string operation) =>
        LoadQuery.SqlLoadQuery($"HrmsApi.Sql.BaoHiemXaHoi.BHXHBienDong_{operation}.sql");

    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };

    private static SqlParameter Date(string name, DateOnly? value) =>
        Parameter(name, SqlDbType.Date, value?.ToDateTime(TimeOnly.MinValue));

    private static SqlParameter Amount(string name, decimal? value) =>
        new(name, SqlDbType.Decimal) { Precision = 18, Scale = 0, Value = (object?)value ?? DBNull.Value };

    private static SqlParameter Id(long? value) => Parameter("@MaBienDong", SqlDbType.BigInt, value);

    public Task<BHXHBienDongPage> GetListAsync(string? maNV, string? thangNam, string? maLoaiBienDong,
        string? trangThai, int pageIndex, int pageSize) =>
        db.ExecuteReaderAsync(Sql("GetList"), async reader =>
        {
            await reader.ReadAsync();
            long total = reader.GetInt64(0);
            await reader.NextResultAsync();
            var items = await reader.MapToListAsync<BHXHBienDongDto>();
            return new BHXHBienDongPage(pageIndex, pageSize, total, items);
        }, parameters:
        [
            Parameter("@MaNV", SqlDbType.Char, maNV, 6),
            Parameter("@ThangNam", SqlDbType.VarChar, thangNam, 7),
            Parameter("@MaLoaiBienDong", SqlDbType.VarChar, maLoaiBienDong, 30),
            Parameter("@TrangThai", SqlDbType.VarChar, trangThai, 30),
            Parameter("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize),
            Parameter("@PageSize", SqlDbType.Int, pageSize)
        ]);

    public Task<BHXHBienDongDto?> GetDetailAsync(long maBienDong) =>
        db.ExecuteSingleAsync<BHXHBienDongDto>(Sql("GetDetail"), parameters: [Id(maBienDong)]);

    public Task<BHXHBienDongDto?> SaveAsync(long? maBienDong, BHXHBienDongInput input, string actor, DateTime now) =>
        db.ExecuteSingleAsync<BHXHBienDongDto>(Sql(maBienDong.HasValue ? "Update" : "Insert"), parameters:
        [
            Id(maBienDong),
            Parameter("@MaNV", SqlDbType.Char, input.MaNV, 6),
            Parameter("@ThangNam", SqlDbType.VarChar, input.ThangNam, 7),
            Parameter("@LoaiBienDong", SqlDbType.NVarChar, input.LoaiBienDong, 50),
            Amount("@MucLuongDongCu", input.MucLuongDongCu),
            Amount("@MucLuongDongMoi", input.MucLuongDongMoi),
            Date("@NgayApDung", input.NgayApDung),
            Parameter("@GhiChu", SqlDbType.NVarChar, input.GhiChu, 255),
            Parameter("@MaDonViBHXH", SqlDbType.BigInt, input.MaDonViBHXH),
            Parameter("@MaLoaiBienDong", SqlDbType.VarChar, input.MaLoaiBienDong, 30),
            Parameter("@MaSoBHXH", SqlDbType.VarChar, input.MaSoBHXH, 20),
            Date("@TuThang", input.TuThang),
            Date("@DenThang", input.DenThang),
            Date("@NgayPhatSinh", input.NgayPhatSinh),
            Date("@NgayKeKhai", input.NgayKeKhai),
            Parameter("@LyDoBienDong", SqlDbType.NVarChar, input.LyDoBienDong, 500),
            Parameter("@MaQuyetDinh", SqlDbType.NVarChar, input.MaQuyetDinh, 50),
            Amount("@LuongChucDanh", input.LuongChucDanh),
            Amount("@PhuCapTinhDong", input.PhuCapTinhDong),
            Amount("@KhoanBoSungTinhDong", input.KhoanBoSungTinhDong),
            Parameter("@TrangThai", SqlDbType.VarChar, input.TrangThai, 30),
            Parameter("@NguonPhatSinh", SqlDbType.VarChar, input.NguonPhatSinh, 30),
            Parameter("@MaThamChieuNguon", SqlDbType.NVarChar, input.MaThamChieuNguon, 100),
            Parameter("@Actor", SqlDbType.NVarChar, actor, 100),
            Parameter("@Now", SqlDbType.DateTime2, now)
        ]);

    public Task<int> DeleteAsync(long maBienDong) =>
        db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Id(maBienDong)]);
}
