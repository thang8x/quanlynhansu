using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.BaoHiemXaHoi;

public sealed class BHXHLoaiBienDongData(IDbHelper db)
{
    private static string Sql(string operation) =>
        LoadQuery.SqlLoadQuery($"HrmsApi.Sql.BaoHiemXaHoi.BHXHLoaiBienDong_{operation}.sql");

    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Value = value ?? DBNull.Value, Size = size };

    private static SqlParameter Code(string value) =>
        Parameter("@MaLoaiBienDong", SqlDbType.VarChar, value, 30);

    public Task<BHXHLoaiBienDongPage> GetListAsync(string? nhomBienDong, bool? trangThai, int pageIndex, int pageSize) =>
        db.ExecuteReaderAsync(Sql("GetList"), async reader =>
        {
            await reader.ReadAsync();
            long total = reader.GetInt64(0);
            await reader.NextResultAsync();
            return new BHXHLoaiBienDongPage
            {
                PageIndex = pageIndex,
                PageSize = pageSize,
                TotalRecords = total,
                Items = await reader.MapToListAsync<BHXHLoaiBienDongDto>()
            };
        }, parameters:
        [
            Parameter("@NhomBienDong", SqlDbType.VarChar, nhomBienDong, 20),
            Parameter("@TrangThai", SqlDbType.Bit, trangThai),
            Parameter("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize),
            Parameter("@PageSize", SqlDbType.Int, pageSize)
        ]);

    public Task<BHXHLoaiBienDongDto?> GetDetailAsync(string maLoaiBienDong) =>
        db.ExecuteSingleAsync<BHXHLoaiBienDongDto>(Sql("GetDetail"), parameters: [Code(maLoaiBienDong)]);

    public Task<BHXHLoaiBienDongDto?> SaveAsync(string maLoaiBienDong, BHXHLoaiBienDongInput input,
        string actor, DateTime now, bool create) =>
        db.ExecuteSingleAsync<BHXHLoaiBienDongDto>(Sql(create ? "Insert" : "Update"), parameters:
        [
            Code(maLoaiBienDong),
            Parameter("@TenLoaiBienDong", SqlDbType.NVarChar, input.TenLoaiBienDong, 150),
            Parameter("@NhomBienDong", SqlDbType.VarChar, input.NhomBienDong, 20),
            Parameter("@MoTa", SqlDbType.NVarChar, input.MoTa, 500),
            Parameter("@HuongBienDong", SqlDbType.SmallInt, input.HuongBienDong),
            Parameter("@YeuCauMucLuongCu", SqlDbType.Bit, input.YeuCauMucLuongCu),
            Parameter("@YeuCauMucLuongMoi", SqlDbType.Bit, input.YeuCauMucLuongMoi),
            Parameter("@YeuCauNgayApDung", SqlDbType.Bit, input.YeuCauNgayApDung),
            Parameter("@YeuCauPheDuyet", SqlDbType.Bit, input.YeuCauPheDuyet),
            Parameter("@ChoPhepTuDong", SqlDbType.Bit, input.ChoPhepTuDong),
            Parameter("@ThuTu", SqlDbType.Int, input.ThuTu),
            Parameter("@TrangThai", SqlDbType.Bit, input.TrangThai),
            Parameter("@Actor", SqlDbType.NVarChar, actor, 100),
            new SqlParameter("@Now", SqlDbType.DateTime2) { Value = now }
        ]);

    public Task<int> DeleteAsync(string maLoaiBienDong) =>
        db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Code(maLoaiBienDong)]);
}
