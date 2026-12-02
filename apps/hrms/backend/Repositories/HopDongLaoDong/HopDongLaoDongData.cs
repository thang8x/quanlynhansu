using HrmsApi.Constants;
using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Dto.TuyenDung;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.HopDongLaoDong;

public class HopDongLaoDongData(IDbHelper db) : IHopDongLaoDongData
{
    private static string Sql(string op)
    {
        return LoadQuery.SqlLoadQuery($"HrmsApi.Sql.HopDongLaoDong.HopDong_{op}.sql");
    }

    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0)
    {
        return new(name, type) { Value = value ?? DBNull.Value, Size = size };
    }

    private static SqlParameter Money(string name, decimal? value, byte precision = 18)
    {
        return new(name, SqlDbType.Decimal) { Value = (object?)value ?? DBNull.Value, Precision = precision, Scale = 2 };
    }

    private static SqlParameter Id(string id)
    {
        return P("@Id", SqlDbType.Char, id, 15);
    }

    private static SqlParameter User(string user)
    {
        return P("@User", SqlDbType.NVarChar, user, 20);
    }

    private static SqlParameter[] Fields(HopDongFields i)
    {
        return
        [
        P("@SoHopDongLaoDong", SqlDbType.NVarChar, i.SoHopDongLaoDong, 30),
        P("@MaLoaiHopDong", SqlDbType.Char, i.MaLoaiHopDong, 5), P("@MaBoPhan", SqlDbType.Char, i.MaBoPhan, 2),
        P("@MaChucVu", SqlDbType.Char, i.MaChucVu, 4),
        P("@NgayKyHopDong", SqlDbType.Date, i.NgayKyHopDong), P("@NgayBatDau", SqlDbType.Date, i.NgayBatDau),
        P("@NgayKetThuc", SqlDbType.Date, i.NgayKetThuc), Money("@LuongCoBan", i.LuongCoBan),
        Money("@MucDongBHXH", i.MucDongBHXH), Money("@LuongPhuCap", i.LuongPhuCap), Money("@TongThuNhap", i.TongThuNhap),
        Money("@LuongThuViec", i.LuongThuViec), P("@GhiChu", SqlDbType.NVarChar, i.GhiChu, 500)
    ];
    }

    private static SqlParameter[] BrowseParameters(DanhSachHopDongInput i) => [
        P("@ChiSapHetHan", SqlDbType.Bit, i.ChiSapHetHan),
        P("@Keyword", SqlDbType.NVarChar, i.Keyword, -1),
        P("@MaNhanVien", SqlDbType.VarChar, i.MaNhanVien, -1), P("@MaLoaiHopDong", SqlDbType.VarChar, i.MaLoaiHopDong, -1),
        P("@MaBoPhan", SqlDbType.VarChar, i.MaBoPhan, -1), P("@MaChucVu", SqlDbType.VarChar, i.MaChucVu, -1),
        P("@TrangThai", SqlDbType.VarChar, i.TrangThaiHopDong, -1),
        P("@TuNgay", SqlDbType.Date, i.TuNgay), P("@DenNgay", SqlDbType.Date, i.DenNgay),
        P("@NgayBatDauTu", SqlDbType.Date, i.NgayBatDauTu), P("@NgayBatDauDen", SqlDbType.Date, i.NgayBatDauDen),
        P("@NgayKetThucTu", SqlDbType.Date, i.NgayKetThucTu), P("@NgayKetThucDen", SqlDbType.Date, i.NgayKetThucDen),
        P("@Offset", SqlDbType.BigInt, ((long)i.PageIndex - 1) * i.PageSize), P("@PageSize", SqlDbType.Int, i.PageSize),
        P("@SortField", SqlDbType.VarChar, i.SortField ?? "ngayKyHopDong", 30),
        P("@SortDirection", SqlDbType.VarChar, i.SortDirection ?? "DESC", 4) ];

    public Task<HopDongPage> GetListAsync(DanhSachHopDongInput i) =>
        db.ExecuteReaderAsync(Sql("BrowseBase") + Sql("BrowseFilter") + Sql("BrowseList"), async reader =>
        {
            var count = await reader.MapToSingleAsync<BrowseCount>();
            await reader.NextResultAsync();
            return new HopDongPage { PageIndex = i.PageIndex, PageSize = i.PageSize,
                TotalRecords = count?.TotalRecords ?? 0, Items = await reader.MapToListAsync<HopDongDto>() };
        }, parameters: BrowseParameters(i));

    public Task<NhanVienHopDongPage> GetEmployeeListAsync(DanhSachHopDongInput i) =>
        db.ExecuteReaderAsync(Sql("BrowseBase") + Sql("BrowseFilter") + Sql("BrowseEmployees"), async reader =>
        {
            var count = await reader.MapToSingleAsync<BrowseCount>();
            await reader.NextResultAsync();
            return new NhanVienHopDongPage { PageIndex = i.PageIndex, PageSize = i.PageSize,
                TotalRecords = count?.TotalRecords ?? 0, Items = await reader.MapToListAsync<NhanVienHopDongDto>() };
        }, parameters: BrowseParameters(i));

    public Task<HopDongPage> GetEmployeeContractsAsync(string maNhanVien, int pageIndex, int pageSize) =>
        GetListAsync(new() { MaNhanVien = maNhanVien, PageIndex = pageIndex, PageSize = pageSize });

    public Task<HopDongStatistics> GetStatisticsAsync() =>
        db.ExecuteReaderAsync(Sql("BrowseStatistics"), async reader =>
        {
            var result = await reader.MapToSingleAsync<HopDongStatistics>() ?? new();
            await reader.NextResultAsync();
            result.TheoLoaiHopDong = await reader.MapToListAsync<HopDongDistribution>();
            await reader.NextResultAsync();
            result.TheoBoPhan = await reader.MapToListAsync<HopDongDistribution>();
            return result;
        });

    public sealed class BrowseCount { public int TotalRecords { get; set; } }

    public Task<List<HopDongDto>> GetHistoryAsync(string maNhanVien)
    {
        return db.ExecuteReaderAsync(Sql("History"), async reader =>
        {
            var contracts = await reader.MapToListAsync<HopDongDto>();
            await reader.NextResultAsync();
            var allowances = await reader.MapToListAsync<HopDongPhuCapDto>();
            var allowancesByContract = allowances.ToLookup(allowance => allowance.MaHopDong);
            foreach (var contract in contracts)
            {
                contract.PhuCaps = allowancesByContract[contract.Id].ToList();
            }

            return contracts;
        }, parameters: [P("@MaNhanVien", SqlDbType.Char, maNhanVien, 6)]);
    }

    public async Task<HopDongDetailDto?> GetDetailAsync(string id, IUnitOfWorks? uow = null)
    {
        HopDongDetailDto? result = await db.ExecuteSingleAsync<HopDongDetailDto>(Sql(uow == null ? "Detail" : "DetailLocked"), parameters: [Id(id)], connection: uow?.Connection, transaction: uow?.Transaction);
        if (result != null)
        {
            result.PhuCaps = await db.ExecuteQueryAsync<HopDongPhuCapDto>(Sql("Allowances"), parameters: [Id(id)], connection: uow?.Connection, transaction: uow?.Transaction);
        }

        return result;
    }
    public Task<List<HopDongDto>> GetExpiringAsync()
    {
        return db.ExecuteQueryAsync<HopDongDto>(Sql("Expiry"));
    }

    public Task<string?> ValidateAsync(HopDongFields i, string employee, string activeStatus, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("Validate"), parameters: [.. Fields(i), .. new[] { P("@MaNhanVien", SqlDbType.Char, employee, 6), P("@ActiveStatus", SqlDbType.Char, activeStatus, 1) }], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<long> GetMaxContractIdAsync(string year, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<long>(Sql("GenerateId"), parameters: [P("@Year", SqlDbType.VarChar, year, 4)],
                connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> InsertAsync(string id, HopDongFields i, string employee, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("Insert"), parameters: [.. Fields(i), .. new[] { Id(id), P("@MaNhanVien", SqlDbType.Char, employee, 6), User(user) }], connection: uow.Connection, transaction: uow.Transaction);
    }

    public async Task<int> InsertAllowancesAsync(string id, IReadOnlyCollection<CreateHopDongPhuCapInput> inputs, string user, IUnitOfWorks uow)
    {
        if (inputs.Count == 0)
        {
            return 0;
        }
        // Five parameters per row plus the shared contract ID and audit user.
        // Reject oversized batches without splitting them into multiple database calls.
        if (inputs.Count > HopDongLaoDongConstants.MaxAllowancesPerBatch)
        {
            return 0;
        }

        var parameters = new List<SqlParameter> { Id(id), User(user) };
        var rows = new List<string>(inputs.Count);
        var codes = new List<string>(inputs.Count);
        var index = 0;
        foreach (CreateHopDongPhuCapInput input in inputs)
        {
            parameters.Add(P($"@MaPhuCap{index}", SqlDbType.Char, input.MaPhuCap, 5));
            parameters.Add(Money($"@SoTien{index}", input.SoTien));
            parameters.Add(Money($"@TyLe{index}", input.TyLe, 5));
            parameters.Add(P($"@MucTinh{index}", SqlDbType.Int, input.MucTinh));
            parameters.Add(P($"@GhiChu{index}", SqlDbType.NVarChar, input.GhiChu, -1));
            codes.Add($"(@MaPhuCap{index})");
            rows.Add($"(@Id, @MaPhuCap{index}, @SoTien{index}, @TyLe{index}, @MucTinh{index}, @GhiChu{index}, @User, GETDATE(), NULL, NULL, 1)");
            index++;
        }

        var sql = Sql("InsertAllowance")
            .Replace("/*AllowanceCodes*/", string.Join(", ", codes))
            .Replace("/*AllowanceValues*/", string.Join(",\n", rows));
        return await db.ExecuteScalarAsync<int>(sql, parameters: [.. parameters],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> UpdateAsync(UpdateHopDongInput input, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("Update"), parameters:
            [.. Fields(input), Id(input.Id), User(user)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> ReplaceAllowancesAsync(string id, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("ReplaceAllowances"),
            parameters: [Id(id)],
            connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> ExpireAsync(IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("Expire"),
            connection: uow.Connection, transaction: uow.Transaction);
    }
    public Task<int> ChangeStatusAsync(ChuyenTrangThaiHopDongInput i, string current, string user, string? approver, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("Status"), parameters: [Id(i.Id), P("@Current", SqlDbType.NVarChar, current, 20), P("@Next", SqlDbType.NVarChar, i.TrangThaiMoi, 20), P("@GhiChu", SqlDbType.NVarChar, i.GhiChu, 500), P("@Approver", SqlDbType.Char, approver, 6), User(user)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<TuyenDungDto?> GetReceptionAsync(long id, IUnitOfWorks uow)
    {
        return db.ExecuteSingleAsync<TuyenDungDto>(Sql("Reception"), parameters: [P("@Id", SqlDbType.BigInt, id)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<bool> EmployeeExistsAsync(string employee, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<bool>(Sql("EmployeeExists"), parameters: [P("@MaNhanVien", SqlDbType.Char, employee, 6)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> LinkReceptionAsync(long id, string employee, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<int>(Sql("LinkReception"), parameters: [P("@Id", SqlDbType.BigInt, id), P("@MaNhanVien", SqlDbType.Char, employee, 6), User(user)], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<string?> InsertEmployeeJobAsync(string employee, string department, string position,
            DateTime appointmentDate, string manager, string user, IUnitOfWorks uow)
    {
        return db.ExecuteScalarAsync<string>(Sql("InsertEmployeeJob"), parameters:
            [
            P("@MaNhanVien", SqlDbType.Char, employee, 6),
            P("@MaBoPhan", SqlDbType.Char, department, 2),
            P("@MaChucVu", SqlDbType.Char, position, 4),
            P("@NgayBoNhiem", SqlDbType.Date, appointmentDate),
            P("@MaNhanVienQuanLy", SqlDbType.Char, manager, 6), User(user)
        ], connection: uow.Connection, transaction: uow.Transaction);
    }

    public Task<int> GetMaxContractNumberAsync(string contractType, string prefix, string yearSuffix)
    {
        return db.ExecuteScalarAsync<int>(Sql("MaxContractNumber"), parameters:
        [
            P("@MaLoaiHopDong", SqlDbType.Char, contractType, 5),
            P("@Prefix", SqlDbType.NVarChar, prefix, 10),
            P("@YearSuffix", SqlDbType.NVarChar, yearSuffix, 5)
        ]);
    }
}
