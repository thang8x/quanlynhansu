using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BaoHiemXaHoi;

public sealed class BHXHDonViData(IDbHelper db)
{
    private static string Sql(string operation) =>
        LoadQuery.SqlLoadQuery($"HrmsApi.Sql.BaoHiemXaHoi.BHXHDonVi_{operation}.sql");

    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };

    private static SqlParameter Date(string name, DateOnly? value) =>
        Parameter(name, SqlDbType.Date, value?.ToDateTime(TimeOnly.MinValue));

    private static SqlParameter Id(long? value) => Parameter("@Id", SqlDbType.BigInt, value);

    public Task<BHXHDonViPage> GetListAsync(string? capDonVi, string? trangThai, long? idDonViCha,
        int pageIndex, int pageSize) =>
        db.ExecuteReaderAsync(Sql("GetList"), async reader =>
        {
            await reader.ReadAsync();
            long total = reader.GetInt64(0);
            await reader.NextResultAsync();
            var items = await reader.MapToListAsync<BHXHDonViDto>();
            return new BHXHDonViPage(pageIndex, pageSize, total, items);
        }, parameters:
        [
            Parameter("@CapDonVi", SqlDbType.VarChar, capDonVi, 15),
            Parameter("@TrangThai", SqlDbType.VarChar, trangThai, 20),
            Parameter("@IdDonViCha", SqlDbType.BigInt, idDonViCha),
            Parameter("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize),
            Parameter("@PageSize", SqlDbType.Int, pageSize)
        ]);

    public Task<BHXHDonViDto?> GetDetailAsync(long id) =>
        db.ExecuteSingleAsync<BHXHDonViDto>(Sql("GetDetail"), parameters: [Id(id)]);

    public Task<BHXHDonViDto?> SaveAsync(long? id, BHXHDonViInput input) =>
        db.ExecuteSingleAsync<BHXHDonViDto>(Sql(id.HasValue ? "Update" : "Insert"), parameters:
        [
            Id(id),
            Parameter("@MaDonVi", SqlDbType.VarChar, input.MaDonVi, 40),
            Parameter("@MaCoQuanBHXH", SqlDbType.VarChar, input.MaCoQuanBHXH, 30),
            Parameter("@MaDinhDanhLienThong", SqlDbType.VarChar, input.MaDinhDanhLienThong, 50),
            Parameter("@TenDonVi", SqlDbType.NVarChar, input.TenDonVi, 200),
            Parameter("@CapDonVi", SqlDbType.VarChar, input.CapDonVi, 15),
            Parameter("@IdDonViCha", SqlDbType.BigInt, input.IdDonViCha),
            Parameter("@TenTinhThanh", SqlDbType.NVarChar, input.TenTinhThanh, 100),
            Parameter("@DiaChi", SqlDbType.NVarChar, input.DiaChi, 300),
            Parameter("@DienThoai", SqlDbType.VarChar, input.DienThoai, 30),
            Parameter("@Email", SqlDbType.VarChar, input.Email, 150),
            Date("@NgayHieuLuc", input.NgayHieuLuc),
            Date("@NgayHetHieuLuc", input.NgayHetHieuLuc),
            Parameter("@TrangThai", SqlDbType.VarChar, input.TrangThai, 20),
            Parameter("@NguonDuLieu", SqlDbType.NVarChar, input.NguonDuLieu, 500),
            Parameter("@NgayDongBo", SqlDbType.DateTime2, input.NgayDongBo)
        ]);

    public Task<int> DeleteAsync(long id) =>
        db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Id(id)]);
}
