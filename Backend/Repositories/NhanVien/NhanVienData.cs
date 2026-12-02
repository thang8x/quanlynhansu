using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.NhanVien;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.NhanVien;

public class NhanVienData(IDbHelper dbHelper) : INhanVienData
{
    private readonly IDbHelper _dbHelper = dbHelper;

    private static string Sql(string operation)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.NhanVien.NhanVien_{operation}.sql");
    }

    // Explicit SQL types and sizes; optional values are passed as DBNull.
    private static SqlParameter Parameter(string name, SqlDbType type, object? value, int size = 0)
    {
        return new(name, type) { Size = size, Value = value ?? DBNull.Value };
    }

    private static SqlParameter Code(string value)
    {
        return Parameter("@MaNhanVien", SqlDbType.Char, value, 6);
    }

    public Task<HrmsApi.Dto.TuyenDung.TuyenDungDto?> GetRecruitmentAsync(long id, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteSingleAsync<HrmsApi.Dto.TuyenDung.TuyenDungDto>(Sql("Recruitment"),
            parameters: [Parameter("@Id", SqlDbType.BigInt, id)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<bool> ExistsAsync(string code, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteScalarAsync<bool>(Sql("Exists"), parameters: [Code(code)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> InsertJobAsync(string code, string department, string position, DateTime appointmentDate,
        string? manager, string user, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteScalarAsync<string>(Sql("InsertJob"), parameters:
        [
            Code(code), Parameter("@MaBoPhan", SqlDbType.Char, department, 2),
            Parameter("@MaChucVu", SqlDbType.Char, position, 4),
            Parameter("@NgayBoNhiem", SqlDbType.Date, appointmentDate),
            Parameter("@MaNhanVienQuanLy", SqlDbType.Char, manager, 6),
            Parameter("@User", SqlDbType.NVarChar, user, 20)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    private static SqlParameter[] InputParameters(NhanVienCreateInput input)
    {
        return
    [
        Parameter("@Ho", SqlDbType.NVarChar, input.Ho, 10),
        Parameter("@TenDem", SqlDbType.NVarChar, input.TenDem, 30),
        Parameter("@Ten", SqlDbType.NVarChar, input.Ten, 20),
        Parameter("@GioiTinh", SqlDbType.Char, input.GioiTinh, 1),
        Parameter("@NgaySinh", SqlDbType.Date, input.NgaySinh, 0),
        Parameter("@DanToc", SqlDbType.Char, input.DanToc, 5),
        Parameter("@TonGiao", SqlDbType.Char, input.TonGiao, 5),
        Parameter("@NoiSinh", SqlDbType.Char, input.NoiSinh, 5),
        Parameter("@DiaChiThuongTru", SqlDbType.NVarChar, input.DiaChiThuongTru, 100),
        Parameter("@DiaChiLienHe", SqlDbType.NVarChar, input.DiaChiLienHe, 100),
        Parameter("@Email", SqlDbType.NVarChar, input.Email, 100),
        Parameter("@SoDienThoai", SqlDbType.NVarChar, input.SoDienThoai, 13),
        Parameter("@TrinhDoHocVan", SqlDbType.Char, input.TrinhDoHocVan, 5),
        Parameter("@TrinhDoChuyenMon", SqlDbType.Char, input.TrinhDoChuyenMon, 5),
        Parameter("@CCCD", SqlDbType.NVarChar, input.CCCD, 20),
        Parameter("@NgayCap", SqlDbType.Date, input.NgayCap, 0),
        Parameter("@NoiCap", SqlDbType.Char, input.NoiCap, 5),
        Parameter("@NgayTuyenDung", SqlDbType.Date, input.NgayTuyenDung, 0),
        Parameter("@SoTaiKhoanNganHang", SqlDbType.NVarChar, input.SoTaiKhoanNganHang, 20),
        Parameter("@NganHang", SqlDbType.Char, string.IsNullOrWhiteSpace(input.NganHang) ? null : input.NganHang, 5),
        Parameter("@SoBaoHiemXaHoi", SqlDbType.NVarChar, input.SoBaoHiemXaHoi, 20),
        Parameter("@MaSoThueCaNhan", SqlDbType.NVarChar, input.MaSoThueCaNhan, 20),
        Parameter("@NgayCapMaSo", SqlDbType.Date, input.NgayCapMaSo, 0),
        Parameter("@SoNguoiPhuThuoc", SqlDbType.Int, input.SoNguoiPhuThuoc, 0),
        Parameter("@TrangThaiNhanVien", SqlDbType.Char, input.TrangThaiNhanVien, 1),
        Parameter("@NgayNghiViec", SqlDbType.Date, input.NgayNghiViec, 0),
    ];
    }

    public Task<List<NhanVienDto>> GetListAsync(string? keyword, string? maBoPhan = null)
    {
        return _dbHelper.ExecuteQueryAsync<NhanVienDto>(Sql("GetList"), parameters: [Parameter("@Keyword", SqlDbType.NVarChar, keyword, -1), Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2)]);
    }

    public Task<NhanVienDto?> GetDetailAsync(string maNhanVien)
    {
        return _dbHelper.ExecuteSingleAsync<NhanVienDto>(Sql("GetDetail"), parameters: [Code(maNhanVien)]);
    }

    public Task<string?> GenerateCodeAsync(IUnitOfWorks? uow = null)
    {
        return _dbHelper.ExecuteScalarAsync<string>(Sql("GenerateCode"), connection: uow?.Connection, transaction: uow?.Transaction);
    }

    public Task<int> ValidateMasterCodeAsync(NhanVienCreateInput input, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteScalarAsync<int>(Sql("ValidateMasterCode"), parameters: InputParameters(input),
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<List<NhanVienQuanHeDto>> GetQuanHeAsync(string maNhanVien)
    {
        return _dbHelper.ExecuteQueryAsync<NhanVienQuanHeDto>(Sql("GetQuanHe"), parameters: [Code(maNhanVien)]);
    }

    public Task<List<NhanVienQuaTrinhDaoTaoDto>> GetQuaTrinhDaoTaoAsync(string maNhanVien)
    {
        return _dbHelper.ExecuteQueryAsync<NhanVienQuaTrinhDaoTaoDto>(Sql("GetQuaTrinhDaoTao"), parameters: [Code(maNhanVien)]);
    }

    public Task<List<NhanVienKinhNghiemDto>> GetKinhNghiemAsync(string maNhanVien)
    {
        return _dbHelper.ExecuteQueryAsync<NhanVienKinhNghiemDto>(Sql("GetKinhNghiem"), parameters: [Code(maNhanVien)]);
    }

    public async Task SaveRelatedAsync(string maNhanVien, NhanVienCreateInput input, string userName, IUnitOfWorks uow)
    {
        SqlConnection connection = uow.Connection
            ?? throw new InvalidOperationException("Saving employee-related rows requires an active unit-of-work connection.");
        SqlTransaction transaction = uow.Transaction
            ?? throw new InvalidOperationException("Saving employee-related rows requires an active transaction.");

        if (input.QuanHe != null)
        {
            await DeleteRelatedAsync("dbo.NhanVienQuanHe", maNhanVien, connection, transaction);
            if (input.QuanHe.Count > 0)
            {
                using DataTable rows = CreateRelationTable(maNhanVien, input.QuanHe, userName);
                await BulkCopyAsync(rows, "dbo.NhanVienQuanHe", connection, transaction);
            }
        }

        if (input.QuaTrinhDaoTao != null)
        {
            await DeleteRelatedAsync("dbo.NhanVienQuaTrinhDaoTao", maNhanVien, connection, transaction);
            if (input.QuaTrinhDaoTao.Count > 0)
            {
                long firstId = await NextRelatedIdAsync("dbo.NhanVienQuaTrinhDaoTao", connection, transaction);
                using DataTable rows = CreateEducationTable(maNhanVien, input.QuaTrinhDaoTao, userName, firstId);
                await BulkCopyAsync(rows, "dbo.NhanVienQuaTrinhDaoTao", connection, transaction);
            }
        }

        if (input.KinhNghiem != null)
        {
            await DeleteRelatedAsync("dbo.NhanVienKinhNghiem", maNhanVien, connection, transaction);
            if (input.KinhNghiem.Count > 0)
            {
                long firstId = await NextRelatedIdAsync("dbo.NhanVienKinhNghiem", connection, transaction);
                using DataTable rows = CreateExperienceTable(maNhanVien, input.KinhNghiem, userName, firstId);
                await BulkCopyAsync(rows, "dbo.NhanVienKinhNghiem", connection, transaction);
            }
        }
    }

    public async Task DeleteAllRelatedAsync(string maNhanVien, IUnitOfWorks uow)
    {
        SqlConnection connection = uow.Connection
            ?? throw new InvalidOperationException("Deleting employee-related rows requires an active unit-of-work connection.");
        SqlTransaction transaction = uow.Transaction
            ?? throw new InvalidOperationException("Deleting employee-related rows requires an active transaction.");

        await DeleteRelatedAsync("dbo.NhanVienQuanHe", maNhanVien, connection, transaction);
        await DeleteRelatedAsync("dbo.NhanVienQuaTrinhDaoTao", maNhanVien, connection, transaction);
        await DeleteRelatedAsync("dbo.NhanVienKinhNghiem", maNhanVien, connection, transaction);
    }

    private async Task DeleteRelatedAsync(string table, string maNhanVien, SqlConnection connection, SqlTransaction transaction)
    {
        // Table names are fixed at call sites; employee values are always parameterized.
        await _dbHelper.ExecuteNonQueryAsync($"DELETE FROM {table} WHERE MaNhanVien = @MaNhanVien",
            parameters: [Code(maNhanVien)], connection: connection, transaction: transaction);
    }

    private async Task<long> NextRelatedIdAsync(string table, SqlConnection connection, SqlTransaction transaction)
    {
        long currentMaximum = await _dbHelper.ExecuteScalarAsync<long>(
            $"SELECT ISNULL(MAX(Id), 0) FROM {table} WITH (TABLOCKX, HOLDLOCK)",
            connection: connection, transaction: transaction);
        return currentMaximum + 1;
    }

    private static async Task BulkCopyAsync(DataTable rows, string table, SqlConnection connection, SqlTransaction transaction)
    {
        using var bulk = new SqlBulkCopy(connection, SqlBulkCopyOptions.CheckConstraints, transaction)
        {
            DestinationTableName = table,
            BatchSize = 500,
            EnableStreaming = true
        };
        foreach (DataColumn column in rows.Columns)
        {
            bulk.ColumnMappings.Add(column.ColumnName, column.ColumnName);
        }

        await bulk.WriteToServerAsync(rows);
    }

    private static DataTable CreateRelationTable(string maNhanVien, IReadOnlyList<NhanVienQuanHeInput> items, string userName)
    {
        DataTable table = new();
        table.Columns.Add("MaNhanVien", typeof(string));
        table.Columns.Add("LoaiQuanHe", typeof(string));
        table.Columns.Add("HoTen", typeof(string));
        table.Columns.Add("SinhNam", typeof(int));
        table.Columns.Add("NguoiPhuThuoc", typeof(bool));
        table.Columns.Add("DaMat", typeof(bool));
        table.Columns.Add("UserCreated", typeof(string));
        table.Columns.Add("CreatedAt", typeof(DateTime));
        table.Columns.Add("UpdatedBy", typeof(string));
        table.Columns.Add("UpdatedAt", typeof(DateTime));
        DateTime createdAt = DateTime.Now;

        foreach (NhanVienQuanHeInput item in items)
        {
            table.Rows.Add(maNhanVien, item.LoaiQuanHe, item.HoTen, DbValue(item.SinhNam),
                item.NguoiPhuThuoc, item.DaMat, userName, createdAt, DBNull.Value, DBNull.Value);
        }

        return table;
    }

    private static DataTable CreateEducationTable(
        string maNhanVien, IReadOnlyList<NhanVienQuaTrinhDaoTaoInput> items, string userName, long firstId)
    {
        EnsureIdRange(firstId, items.Count);
        DataTable table = new();
        table.Columns.Add("Id", typeof(int));
        table.Columns.Add("MaNhanVien", typeof(string));
        table.Columns.Add("MucDaoTao", typeof(string));
        table.Columns.Add("TruongDaoTao", typeof(string));
        table.Columns.Add("NoiDungDaoTao", typeof(string));
        table.Columns.Add("ChungChi", typeof(string));
        table.Columns.Add("ThangNamHoanThanh", typeof(string));
        table.Columns.Add("UserCreated", typeof(string));
        table.Columns.Add("CreatedAt", typeof(DateTime));
        table.Columns.Add("UpdatedBy", typeof(string));
        table.Columns.Add("UpdatedAt", typeof(DateTime));
        DateTime createdAt = DateTime.Now;

        for (int i = 0; i < items.Count; i++)
        {
            NhanVienQuaTrinhDaoTaoInput item = items[i];
            table.Rows.Add(checked((int)(firstId + i)), maNhanVien, item.MucDaoTao,
                DbValue(item.TruongDaoTao), DbValue(item.NoiDungDaoTao), DbValue(item.ChungChi),
                DbValue(item.ThangNamHoanThanh), userName, createdAt, DBNull.Value, DBNull.Value);
        }

        return table;
    }

    private static DataTable CreateExperienceTable(
        string maNhanVien, IReadOnlyList<NhanVienKinhNghiemInput> items, string userName, long firstId)
    {
        EnsureIdRange(firstId, items.Count);
        DataTable table = new();
        table.Columns.Add("Id", typeof(int));
        table.Columns.Add("MaNhanVien", typeof(string));
        table.Columns.Add("LoaiHinhLamViec", typeof(string));
        table.Columns.Add("TenCongTy", typeof(string));
        table.Columns.Add("ChucVu", typeof(string));
        table.Columns.Add("BoPhan", typeof(string));
        table.Columns.Add("TinhThanhPho", typeof(string));
        table.Columns.Add("ThangNamBatDau", typeof(string));
        table.Columns.Add("ThangNamKetThuc", typeof(string));
        table.Columns.Add("UserCreated", typeof(string));
        table.Columns.Add("CreatedAt", typeof(DateTime));
        table.Columns.Add("UpdatedBy", typeof(string));
        table.Columns.Add("UpdatedAt", typeof(DateTime));
        DateTime createdAt = DateTime.Now;

        for (int i = 0; i < items.Count; i++)
        {
            NhanVienKinhNghiemInput item = items[i];
            table.Rows.Add(checked((int)(firstId + i)), maNhanVien, item.LoaiHinhLamViec,
                DbValue(item.TenCongTy), DbValue(item.ChucVu), DbValue(item.BoPhan),
                DbValue(item.TinhThanhPho), DbValue(item.ThangNamBatDau), DbValue(item.ThangNamKetThuc),
                userName, createdAt, DBNull.Value, DBNull.Value);
        }

        return table;
    }

    private static object DbValue(object? value) => value ?? DBNull.Value;

    private static void EnsureIdRange(long firstId, int count)
    {
        if (count > 0 && (firstId > int.MaxValue || firstId + count - 1L > int.MaxValue))
        {
            throw new InvalidOperationException("Employee-related row identifiers are exhausted.");
        }
    }

    public Task<string?> InsertAsync(string maNhanVien, NhanVienCreateInput input, string userName, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteScalarAsync<string>(Sql("Insert"), parameters: [.. InputParameters(input)
, .. new[] { Code(input.MaNhanVien), Parameter("@CreatedBy", SqlDbType.NVarChar, userName, 20) }],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(NhanVienUpdateInput input, string userName, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteScalarAsync<int>(Sql("Update"), parameters: [.. InputParameters(input)
, .. new[] { Code(input.MaNhanVien), Parameter("@UpdatedBy", SqlDbType.NVarChar, userName, 20) }],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> DeleteAsync(string maNhanVien, IUnitOfWorks uow)
    {
        return _dbHelper.ExecuteScalarAsync<int>(Sql("Delete"), parameters: [Code(maNhanVien)],
            connection: uow.Connection, transaction: uow.Transaction);
    }
}
