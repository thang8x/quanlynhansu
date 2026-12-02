using System.Data;
using System.Reflection;
using HrmsApi.Common;
using HrmsApi.Dto.QuyetDinhNhanSu;
using Microsoft.Data.SqlClient;
namespace HrmsApi.Repositories.QuyetDinhNhanSu;

public class QuyetDinhData(IDbHelper db) : IQuyetDinhData
{
    private static string Sql(string op) => LoadQuery.SqlLoadQuery($"HrmsApi.Sql.QuyetDinhNhanSu.QuyetDinh_{op}.sql");
    private static SqlParameter P(string name, SqlDbType type, object? value, int size = 0) => new(name, type) { Value = value ?? DBNull.Value, Size = size };
    public async Task<QuyetDinhPage> GetPageAsync(string? keyword, string? trangThai, int pageIndex, int pageSize) =>
        await db.ExecuteReaderAsync(Sql("List"), async r =>
        {
            await r.ReadAsync(); int count = r.GetInt32(0); await r.NextResultAsync();
            var items = await r.MapToListAsync<QuyetDinhDto>(); await r.NextResultAsync(); var departments = await r.MapToListAsync<QuyetDinhDepartmentDto>();
            foreach (var item in items) item.BoPhans = departments.Where(x => x.QuyetDinhId == item.Id).ToList();
            return new QuyetDinhPage { Items = items, TotalRecords = count, PageIndex = pageIndex, PageSize = pageSize };
        }, parameters: [P("@Keyword", SqlDbType.NVarChar, keyword, -1), P("@TrangThai", SqlDbType.Char, trangThai, 2), P("@Offset", SqlDbType.BigInt, ((long)pageIndex - 1) * pageSize), P("@PageSize", SqlDbType.Int, pageSize)]);
    public Task<QuyetDinhDto?> GetAsync(long id, IUnitOfWorks? uow = null, bool locked = false) => db.ExecuteReaderAsync(Sql("Get").Replace("__LOCK__", locked ? "WITH(UPDLOCK,HOLDLOCK)" : ""), async r =>
    {
        var header = await r.MapToSingleAsync<QuyetDinhDto>(); if (header == null) return null;
        await r.NextResultAsync(); header.NhanViens = await r.MapToListAsync<QuyetDinhEmployeeDto>();
        await r.NextResultAsync(); var jobs = await r.MapToListAsync<QuyetDinhAppointmentDto>();
        await r.NextResultAsync(); var salaries = await r.MapToListAsync<QuyetDinhSalaryDto>();
        var jobsByEmployee = jobs.ToLookup(x => x.QuyetDinhNhanSuNhanVienId);
        var salariesByEmployee = salaries.ToLookup(x => x.QuyetDinhNhanSuNhanVienId);
        foreach (var employee in header.NhanViens)
        {
            employee.BoNhiems = jobsByEmployee[employee.Id].ToList();
            employee.Luongs = salariesByEmployee[employee.Id].ToList();
        }
        header.BoPhans = header.NhanViens.GroupBy(x => x.MaBoPhan).Select(x => new QuyetDinhDepartmentDto { QuyetDinhId = id, MaBoPhan = x.Key, TenBoPhan = x.First().TenBoPhan }).ToList();
        return header;
    }, parameters: [P("@Id", SqlDbType.BigInt, id)], connection: uow?.Connection, transaction: uow?.Transaction);
    private static SqlParameter[] Header(QuyetDinhSaveInput i, string user, long? id = null, string? version = null) => [
        P("@Id",SqlDbType.BigInt,id),P("@RowVersion",SqlDbType.Binary,version==null?null:Convert.FromHexString(version[2..]),8),P("@User",SqlDbType.VarChar,user,50),
        P("@SoQuyetDinh",SqlDbType.VarChar,i.SoQuyetDinh,50),P("@LoaiQuyetDinh",SqlDbType.Char,i.LoaiQuyetDinh,5),
        P("@PhamViApDung",SqlDbType.VarChar,i.PhamViApDung,10),P("@CachXacDinhDoiTuong",SqlDbType.Char,i.CachXacDinhDoiTuong,1),
        P("@NgayQuyetDinh",SqlDbType.Date,i.NgayQuyetDinh.Date),P("@NgayHieuLuc",SqlDbType.Date,i.NgayHieuLuc.Date),
        P("@TieuDe",SqlDbType.NVarChar,i.TieuDe,250),P("@LyDo",SqlDbType.NVarChar,i.LyDo,1000),P("@GhiChu",SqlDbType.NVarChar,i.GhiChu,1000)];
    public Task<long> InsertAsync(QuyetDinhSaveInput input, string user, IUnitOfWorks uow) => db.ExecuteScalarAsync<long>(Sql("ValidateHeader") + Sql("Insert"), parameters: Header(input, user), connection: uow.Connection, transaction: uow.Transaction);
    public async Task UpdateAsync(QuyetDinhUpdateInput input, string user, IUnitOfWorks uow) => await db.ExecuteNonQueryAsync(Sql("ValidateHeader") + Sql("Update"), parameters: Header(input, user, input.Id, input.RowVersion), connection: uow.Connection, transaction: uow.Transaction);
    public async Task ChangeStatusAsync(QuyetDinhStatusInput input, string user, IUnitOfWorks uow) => await db.ExecuteNonQueryAsync(Sql("Status"), parameters: [P("@Id", SqlDbType.BigInt, input.Id), P("@RowVersion", SqlDbType.Binary, Convert.FromHexString(input.RowVersion[2..]), 8), P("@TrangThai", SqlDbType.Char, input.TrangThai, 2), P("@User", SqlDbType.VarChar, user, 50)], connection: uow.Connection, transaction: uow.Transaction);
    private static DataTable StageTable()
    {
        var table = new DataTable();
        table.Columns.Add("RowKind", typeof(string)); table.Columns.Add("MaNhanVien", typeof(string));
        table.Columns.Add("NguonDoiTuong", typeof(string)); table.Columns.Add("LyDoNgoaiLe", typeof(string));
        foreach (var type in new[] { typeof(QuyetDinhAppointmentInput), typeof(QuyetDinhSalaryInput) })
            foreach (var property in type.GetProperties()) table.Columns.Add(property.Name, Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType);
        return table;
    }
    private static void AddStage(DataTable table, string kind, string employee, object value)
    {
        var row = table.NewRow(); row["RowKind"] = kind; row["MaNhanVien"] = employee;
        foreach (var property in value.GetType().GetProperties())
        {
            if (!table.Columns.Contains(property.Name) || property.Name == "MaNhanVien") continue;
            var item = property.GetValue(value); row[property.Name] = item is DateTime date ? date.Date : item ?? DBNull.Value;
        }
        table.Rows.Add(row);
    }
    public async Task SaveChildrenAsync(long id, QuyetDinhSaveInput input, string user, IUnitOfWorks uow)
    {
        await db.ExecuteNonQueryAsync(Sql("Stage"), connection: uow.Connection, transaction: uow.Transaction);
        using var stage = StageTable();
        foreach (var employee in input.NhanViens)
        {
            AddStage(stage, "N", employee.MaNhanVien, new { employee.NguonDoiTuong, employee.LyDoNgoaiLe });
            foreach (var job in employee.BoNhiems) AddStage(stage, "J", employee.MaNhanVien, job);
            foreach (var salary in employee.Luongs) AddStage(stage, "L", employee.MaNhanVien, salary);
        }
        if (stage.Rows.Count > 0)
        {
            using var bulk = new SqlBulkCopy(uow.Connection!, SqlBulkCopyOptions.CheckConstraints, uow.Transaction) { DestinationTableName = "#DecisionStage", BatchSize = 1000, BulkCopyTimeout = 60 };
            foreach (DataColumn column in stage.Columns) bulk.ColumnMappings.Add(column.ColumnName, column.ColumnName);
            await bulk.WriteToServerAsync(stage);
        }
        await db.ExecuteNonQueryAsync(Sql("SaveChildren"), parameters: [P("@Id", SqlDbType.BigInt, id), P("@User", SqlDbType.VarChar, user, 50)], connection: uow.Connection, transaction: uow.Transaction);
    }
    public Task<List<QuyetDinhSalaryDto>> SalarySnapshotAsync(string employee, DateTime date) => db.ExecuteQueryAsync<QuyetDinhSalaryDto>("""
SELECT H.Id,H.ThanhPhanLuongId,T.TinhDongBHXH,T.MaThanhPhan AS MaThanhPhanLuong,T.TenThanhPhan AS TenThanhPhanLuong,
 H.GiaTri AS GiaTriCu,H.GiaTri AS GiaTriMoi,H.CachTinh AS CachTinhCu,H.CachTinh AS CachTinhMoi,H.DonViGiaTri AS DonViGiaTriCu,H.DonViGiaTri AS DonViGiaTriMoi,
 H.MucTinhHangMucId AS MucTinhHangMucCuId,H.MucTinhHangMucId AS MucTinhHangMucMoiId,@Date AS NgayBatDau
FROM dbo.ThanhPhanLuong T CROSS APPLY(SELECT TOP(1) L.* FROM dbo.LichSuLuongNhanVien L WHERE L.ThanhPhanLuongId=T.Id AND L.MaNhanVien=@Employee AND L.NgayBatDau<=@Date AND (L.NgayKetThuc IS NULL OR L.NgayKetThuc>=@Date) ORDER BY L.NgayBatDau DESC,L.Id DESC) H
WHERE T.TrangThai=1 ORDER BY T.Id;
""", parameters: [P("@Employee", SqlDbType.Char, employee, 6), P("@Date", SqlDbType.Date, date.Date)]);
    public Task<List<DecisionSalaryComponent>> SalaryComponentsAsync() => db.ExecuteQueryAsync<DecisionSalaryComponent>("SELECT Id,MaThanhPhan,TenThanhPhan,TinhDongBHXH FROM dbo.ThanhPhanLuong WHERE TrangThai=1 ORDER BY Id");
}
public class DecisionSalaryComponent
{
    [HotChocolate.GraphQLType(typeof(HotChocolate.Types.IdType))] public long Id { get; set; }
    public string MaThanhPhan { get; set; } = "";
    public string TenThanhPhan { get; set; } = "";
    public bool TinhDongBHXH { get; set; }
}
