using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.ServiceCharge;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.ServiceCharge;

public sealed class ServiceChargeData(IDbHelper db)
{
    // Đọc master theo Id hoặc tháng/năm, không tự chọn một bản ghi nếu tháng có nhiều cấu hình.
    public Task<List<ServiceChargeDto>> GetPeriodsAsync(long? id, int? nam, int? thang, CancellationToken ct) =>
        db.ExecuteReaderAsync("""
            SELECT TOP (2) m.* FROM dbo.ServiceChargeMaster m
            WHERE (@Id IS NOT NULL AND m.Id=@Id)
               OR (@Id IS NULL AND m.Nam=@Nam AND m.Thang=@Thang)
            ORDER BY m.Id DESC;
            """, reader => reader.MapToListAsync<ServiceChargeDto>(ct),
            parameters: [P("@Id", SqlDbType.BigInt, id), P("@Nam", SqlDbType.Int, nam), P("@Thang", SqlDbType.Int, thang)],
            cancellationToken: ct);

    public Task<ServiceChargeStaffPage> GetStaffAsync(long serviceChargeId, int page, int pageSize, CancellationToken ct) =>
        db.ExecuteReaderAsync("""
            SELECT COUNT(*) AS TotalCount, COALESCE(SUM(SoTienSC),0) AS TongTienSC
            FROM dbo.VwPhanBoServiceChargeNhanVien WHERE ServiceChargeId=@Id;
            SELECT Id,ServiceChargeId,MaNhanVien,Ho,TenDem,Ten,NgaySinh,Gender,
                   MaBoPhan,TenBoPhan,MaChucVu,TenChucVu,HesoSC,SoTienSC
            FROM dbo.VwPhanBoServiceChargeNhanVien WHERE ServiceChargeId=@Id
            ORDER BY MaBoPhan,MaNhanVien,Id
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
            """, async reader =>
            {
                var result = new ServiceChargeStaffPage { Page = page, PageSize = pageSize };
                if (await reader.ReadAsync(ct))
                {
                    result.TotalCount = reader.GetInt32(0);
                    result.TongTienSC = reader.GetDecimal(1);
                }
                await reader.NextResultAsync(ct);
                result.Items = await reader.MapToListAsync<ServiceChargeStaffDto>(ct);
                return result;
            }, parameters: [P("@Id", SqlDbType.BigInt, serviceChargeId),
                P("@Offset", SqlDbType.BigInt, ((long)page - 1) * pageSize), P("@PageSize", SqlDbType.Int, pageSize)],
            cancellationToken: ct);

    public async Task<ServiceChargeRunResult> AllocateAsync(long serviceChargeId, long kyChamCongId,
        string status, string actor, CancellationToken ct)
    {
        var result = new SqlParameter("@Result", SqlDbType.Int) { Direction = ParameterDirection.Output };
        var msg = new SqlParameter("@Msg", SqlDbType.NVarChar, 100) { Direction = ParameterDirection.Output };
        // Procedure tự quản lý transaction và khóa phân bổ; không truyền transaction bên ngoài.
        // Đóng toàn bộ reader trước khi lấy hai output, bỏ qua các result set tạm của procedure.
        await db.ExecuteReaderAsync("dbo.usp_TinhServiceChargeStaff", async reader =>
        {
            while (await reader.NextResultAsync(ct)) { }
            return true;
        }, CommandType.StoredProcedure, [P("@ServiceChargeId", SqlDbType.BigInt, serviceChargeId),
            P("@KyChamCongId", SqlDbType.BigInt, kyChamCongId), P("@TrangThaiSCDuocTinh", SqlDbType.VarChar, status, 20),
            result, msg, P("@NguoiThucHien", SqlDbType.NVarChar, actor, 20)], cancellationToken: ct);
        if (result.Value is not int code || msg.Value is not string message)
            throw new InvalidOperationException("usp_TinhServiceChargeStaff chưa gán đủ output.");
        return new ServiceChargeRunResult { Result = code, Msg = message };
    }

    // Đọc tối đa hai bản ghi để phát hiện cấu hình trùng kỳ, tránh tự chọn sai bản ghi khi sửa.
    public Task<List<ServiceChargeDto>> GetByPayrollAsync(long kyLuong, CancellationToken ct) =>
        db.ExecuteReaderAsync("SELECT TOP (2) * FROM dbo.ServiceChargeMaster WHERE KyLuong=@KyLuong ORDER BY Id DESC;",
            reader => reader.MapToListAsync<ServiceChargeDto>(ct),
            parameters: [P("@KyLuong", SqlDbType.BigInt, kyLuong)], cancellationToken: ct);

    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) =>
        new(name, type) { Size = size, Value = value ?? DBNull.Value };

    private static SqlParameter Money(string name, decimal? value) =>
        new(name, SqlDbType.Decimal) { Precision = 12, Scale = 2, Value = (object?)value ?? DBNull.Value };

    public Task<ServiceChargeDto?> GetForUpdateAsync(long id, IUnitOfWorks uow, CancellationToken ct) =>
        db.ExecuteReaderAsync(
            "SELECT * FROM dbo.ServiceChargeMaster WITH (UPDLOCK,HOLDLOCK) WHERE Id=@Id;",
            reader => reader.MapToSingleAsync<ServiceChargeDto>(ct),
            parameters: [P("@Id", SqlDbType.BigInt, id)],
            connection: uow.Connection, transaction: uow.Transaction, cancellationToken: ct);

    public Task<ServiceChargeDto?> SaveAsync(ServiceChargeDto row, bool create, string? expectedStatus,
        IUnitOfWorks uow, CancellationToken ct) =>
        db.ExecuteReaderAsync(LoadQuery.SqlLoadQuery(create
                ? "HrmsApi.Sql.ServiceCharge.ServiceCharge_Insert.sql"
                : "HrmsApi.Sql.ServiceCharge.ServiceCharge_Update.sql"),
            reader => reader.MapToSingleAsync<ServiceChargeDto>(ct), parameters:
            [
                P("@Id", SqlDbType.BigInt, row.Id), P("@KyLuong", SqlDbType.BigInt, row.KyLuong),
                P("@Thang", SqlDbType.Int, row.Thang), P("@Nam", SqlDbType.Int, row.Nam),
                Money("@QuyScThangTruoc", row.QuyScThangTruoc), Money("@QuyScThang", row.QuyScThang),
                P("@TrangThai", SqlDbType.VarChar, row.TrangThai, 20),
                P("@CreatedBy", SqlDbType.NVarChar, row.CreatedBy, 20),
                P("@CreatedAt", SqlDbType.DateTime, row.CreatedAt),
                P("@UpdatedBy", SqlDbType.NVarChar, row.UpdatedBy, 20),
                P("@UpdatedAt", SqlDbType.DateTime, row.UpdatedAt),
                P("@ExpectedStatus", SqlDbType.VarChar, expectedStatus, 20)
            ], connection: uow.Connection, transaction: uow.Transaction, cancellationToken: ct);
}
