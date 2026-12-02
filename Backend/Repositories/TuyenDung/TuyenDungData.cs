using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.TuyenDung;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.TuyenDung;

public class TuyenDungData(IDbHelper db) : ITuyenDungData
{
    private readonly IDbHelper _db = db;

    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.TuyenDung.TuyenDung_{operation}.sql");
    }

    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0)
    {
        return new(name, type) { Size = size, Value = value ?? DBNull.Value };
    }

    private static SqlParameter Money(string name, decimal value)
    {
        return new(name, SqlDbType.Decimal)
        {
            Precision = 18,
            Scale = 2,
            Value = value
        };
    }

    private static SqlParameter[] InputParameters(TuyenDungCreateInput input)
    {
        return
    [
        Parameter("@NgayTiepNhanHoSo", SqlDbType.Date, input.NgayTiepNhanHoSo),
        Parameter("@NgaySinh", SqlDbType.Date, input.NgaySinh),
        Parameter("@GhiChu", SqlDbType.NVarChar, input.GhiChu, 255),
        Parameter("@NgayTiepNhan", SqlDbType.Date, input.NgayTiepNhan),
        Parameter("@Ho", SqlDbType.NVarChar, input.Ho, 10),
        Parameter("@TenDem", SqlDbType.NVarChar, input.TenDem, 30),
        Parameter("@Ten", SqlDbType.NVarChar, input.Ten, 20),
        Parameter("@GioiTinh", SqlDbType.Char, input.GioiTinh, 1),
        Parameter("@SoDienThoai", SqlDbType.NVarChar, input.SoDienThoai, 13),
        Parameter("@Email", SqlDbType.NVarChar, input.Email, 100),
        Parameter("@SoCCCD", SqlDbType.NVarChar, input.SoCCCD, 13),
        Parameter("@NgayCap", SqlDbType.Date, input.NgayCap),
        Parameter("@NoiCap", SqlDbType.Char, input.NoiCap, 5),
        Money("@TongThuNhapThoaThuan", input.TongThuNhapThoaThuan),
        Money("@LuongCoBan", input.LuongCoBan),
        Money("@LuongThuViec", input.LuongThuViec),
        Parameter("@MaBoPhanDuKien", SqlDbType.Char, input.MaBoPhanDuKien, 2),
        Parameter("@MaChucVuDuKien", SqlDbType.Char, input.MaChucVuDuKien, 4),
        Parameter("@NgayBatDauLamViec", SqlDbType.Date, input.NgayBatDauLamViec)
    ];
    }

    private static SqlParameter Id(long id)
    {
        return Parameter("@Id", SqlDbType.BigInt, id);
    }

    private static SqlParameter User(string name)
    {
        return Parameter("@UserName", SqlDbType.NVarChar, name, 20);
    }

    public Task<int> ValidateDanhMucAsync(TuyenDungCreateInput input, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("ValidateDanhMuc"), parameters: InputParameters(input), connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<long> InsertAsync(TuyenDungCreateInput input, string userName, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<long>(Sql("Insert"), parameters: [.. InputParameters(input), .. new[] { User(userName) }], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(TuyenDungUpdateInput input, string userName, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Update"), parameters: [.. InputParameters(input), .. new[] { Id(input.Id), User(userName) }], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> DeleteAsync(long id, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Id(id)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> GetStatusAsync(long id, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<string>(Sql("GetStatus"), parameters: [Id(id)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateStatusAsync(long id, string currentStatus, string nextStatus, bool tiepNhan, string userName, IUnitOfWorks uow)
    {
        return _db.ExecuteScalarAsync<int>(Sql("UpdateStatus"), parameters: [Id(id), Parameter("@CurrentStatus", SqlDbType.Char, currentStatus, 1), Parameter("@TrangThai", SqlDbType.Char, nextStatus, 1), Parameter("@TiepNhan", SqlDbType.Bit, tiepNhan), User(userName)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public async Task<int> ConfirmNhanViecAsync(long id, DateTime ngayBatDauLamViec, string userName, IUnitOfWorks uow)
    {
        var code = await _db.ExecuteScalarAsync<string>(
            LoadQuery.SqlLoadQuery("HrmsApi.Sql.NhanVien.NhanVien_GenerateCode.sql"),
            connection: uow.Connection, transaction: uow.Transaction);
        if (string.IsNullOrWhiteSpace(code))
        {
            throw new InvalidOperationException("Employee code was not generated.");
        }

        return await _db.ExecuteScalarAsync<int>(Sql("ConfirmNhanViec"), parameters:
        [
            Id(id), Parameter("@NgayBatDauLamViec", SqlDbType.Date, ngayBatDauLamViec),
            Parameter("@MaNhanVien", SqlDbType.Char, code, 6), User(userName)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<TuyenDungDto>> GetNhanSuNhanViecAsync(string? keyword)
    {
        return _db.ExecuteQueryAsync<TuyenDungDto>(Sql("GetNhanSuNhanViec"), parameters: [Parameter("@Keyword", SqlDbType.NVarChar, keyword, -1)]);
    }

    public Task<List<TuyenDungDto>> GetListAsync(string? keyword)
    {
        return _db.ExecuteQueryAsync<TuyenDungDto>(Sql("GetList"), parameters:
        [
            Parameter("@Keyword", SqlDbType.NVarChar, keyword, -1)
        ]);
    }

    public Task<TuyenDungDto?> GetNhanSuNhanViecDetailAsync(long id)
    {
        return _db.ExecuteSingleAsync<TuyenDungDto>(Sql("GetNhanSuNhanViecDetail"), parameters: [Id(id)]);
    }

    public Task<TuyenDungDto?> GetDetailAsync(long id)
    {
        return _db.ExecuteSingleAsync<TuyenDungDto>(Sql("GetDetail"), parameters: [Id(id)]);
    }

    public Task<NhanVienSourceDetail?> GetForNhanVienAsync(long id)
    {
        return _db.ExecuteSingleAsync<NhanVienSourceDetail>(Sql("GetForNhanVien"), parameters: [Id(id)]);
    }

    public Task<HopDongSourceDetail?> GetForHopDongAsync(long id)
    {
        return _db.ExecuteSingleAsync<HopDongSourceDetail>(Sql("GetForHopDong"), parameters: [Id(id)]);
    }
}
