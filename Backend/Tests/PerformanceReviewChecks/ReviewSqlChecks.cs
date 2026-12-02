using System.Data;
using System.Reflection;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NhanVienNghiPhep;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

public static class ReviewSqlChecks
{
    public static async Task Run()
    {
        int passed = 0;
        void Check(bool ok, string label) { if (!ok) throw new Exception(label); passed++; Console.WriteLine("PASS SQL " + label); }
        var configuration = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory()).AddJsonFile("appsettings.json")
            .AddJsonFile("appsettings.Development.json", optional: true)
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Database:ConnectionTimeoutSeconds"] = "8" }).Build();
        var helper = new DbHelper(configuration);
        await using var connection = await helper.CreateConnectionAsync();
        string sequence = "Review_" + Guid.NewGuid().ToString("N");
        async Task Exec(string sql)
        { await using var command = new SqlCommand(sql, connection); await command.ExecuteNonQueryAsync(); }
        try
        {
            await Exec($"EXEC tempdb.sys.sp_executesql N'CREATE SEQUENCE dbo.{sequence} AS bigint START WITH 1000';");
            await Exec("""
                CREATE TABLE #ReviewSchedules (
                    Id bigint NOT NULL,NgayLamViec date NOT NULL,MaNhanVien char(6),MaCa char(5),MaBoPhan char(2),MaChucVu char(4),
                    ThoiGianBatDau datetime2(0),ThoiGianKetThuc datetime2(0),TrangThai char(1),NguonPhanCong char(1),ToanCa bit,
                    MaLoaiNghiPhep char(5),GhiChu nvarchar(500),CreatedAt datetime2(0),CreatedBy varchar(50),GioCongChuan numeric(5,2),
                    HeSoCa numeric(3,2),IsLocked bit,PRIMARY KEY(Id,NgayLamViec),UNIQUE(MaNhanVien,NgayLamViec));
                CREATE TABLE #ReviewHistory (
                    Id bigint NOT NULL PRIMARY KEY,MaNhanVien char(6),Ho nvarchar(20),TenDem nvarchar(20),Ten nvarchar(20),NgaySinh date,
                    MaBoPhan char(2),TenBoPhan nvarchar(100),MaChucVu char(4),TenChucVu nvarchar(100),NgayDangKyLichNghi datetime,
                    TuNgay datetime,DenNgay datetime,SoNgayNghi decimal(5,2),LyDoNghi nvarchar(100),NgayDuyet datetime,NguoiDuyetDon char(6),TinhTrang char(1));
                INSERT #ReviewHistory(Id,MaNhanVien,MaBoPhan,TuNgay,DenNgay,TinhTrang) VALUES
                    (1,'000001','01','20240131 23:59:59.997','20240203','N'),
                    (2,'000001','01','20240201','20240202','A'),
                    (3,'000001','01','20240229 12:00','20240302','N'),
                    (4,'000001','01','20240229 23:59:59.997','20240302','C'),
                    (5,'000001','01','20240301','20240302','N'),
                    (6,'000001','01','20251231 23:59:59.997','20260101','N'),
                    (7,'000001','01','99991231 23:59:59.997','99991231 23:59:59.997','N');
                """);
            var rows = Enumerable.Range(0, 220).Select(i => new PhanCongCaDto { MaNhanVien = (i / 22 + 1).ToString("D6"),
                NgayLamViec = new DateTime(2026, 11, 1).AddDays(i % 22), MaCa = "AD001", MaBoPhan = "01", MaChucVu = "CV01",
                ThoiGianBatDau = new DateTime(2026, 11, 1).AddDays(i % 22).AddHours(8),
                ThoiGianKetThuc = new DateTime(2026, 11, 1).AddDays(i % 22).AddHours(17),
                TrangThai = "2", NguonPhanCong = "2", ToanCa = true, GioCongChuan = 8, HeSoCa = 1, IsLocked = true }).ToList();
            string sql = LoadQuery.SqlLoadQuery("HrmsApi.Sql.XepCa.XepCa_AssignAdministrativeMonthBatch.sql")
                .Replace("dbo.PhanCongCa", "#ReviewSchedules").Replace("dbo.XepCa_PhanCongCaSequence", "tempdb.dbo." + sequence);
            async Task<List<PhanCongCaLoiDto>> Save(SqlTransaction transaction)
            {
                await using var command = new SqlCommand(sql, connection, transaction);
                command.Parameters.Add(new SqlParameter("@Rows", SqlDbType.NVarChar, -1) { Value = JsonSerializer.Serialize(rows) });
                command.Parameters.Add(new SqlParameter("@Now", SqlDbType.DateTime2) { Value = new DateTime(2026, 11, 2) });
                command.Parameters.Add(new SqlParameter("@User", SqlDbType.VarChar, 50) { Value = "review-tester" });
                await using var reader = await command.ExecuteReaderAsync();
                return await reader.MapToListAsync<PhanCongCaLoiDto>();
            }
            await using (var transaction = (SqlTransaction)await connection.BeginTransactionAsync())
            {
                var saved = await Save(transaction);
                Check(saved.Count == 220 && saved.Select(r => r.Id).Distinct().Count() == 220, "one batch inserts 220 rows with unique sequence IDs");
                Check(saved.Select(r => r.MaNhanVien).SequenceEqual(rows.Select(r => r.MaNhanVien))
                    && saved.Select(r => r.NgayLamViec).SequenceEqual(rows.Select(r => r.NgayLamViec)), "batch preserves input/result ordering");
                await transaction.CommitAsync();
            }
            await using (var command = new SqlCommand("SELECT COUNT(*) FROM #ReviewSchedules WHERE ThoiGianBatDau=DATEADD(hour,8,CONVERT(datetime2,NgayLamViec)) AND ThoiGianKetThuc=DATEADD(hour,17,CONVERT(datetime2,NgayLamViec)) AND ToanCa=1 AND CreatedBy='review-tester' AND GioCongChuan=8 AND HeSoCa=1 AND IsLocked=1", connection))
                Check((int)(await command.ExecuteScalarAsync())! == 220, "batch preserves all calculated times and audit/default metadata");
            await using (var transaction = (SqlTransaction)await connection.BeginTransactionAsync())
            {
                try { await Save(transaction); throw new Exception("Expected duplicate conflict"); }
                catch (SqlException ex) when (ex.Number is 2601 or 2627)
                { await transaction.RollbackAsync(); Check(true, "batch respects duplicate protection and transaction rollback"); }
            }
            var proxy = DispatchProxy.Create<IDbHelper, ReviewFixtureDb>();
            var fixture = (ReviewFixtureDb)(object)proxy; fixture.Target = helper; fixture.Connection = connection;
            var history = new NhanVienNghiPhepQueryData(proxy);
            var february = await history.GetHistoryAsync(2, 2024, null, null, null, 1, 20);
            Check(february.TotalRecords == 3 && february.Items.Select(r => r.Id).Order().SequenceEqual(new long[] { 2, 3, 4 }),
                "leave history date range includes full leap-month boundaries and excludes January start");
            var empty = await history.GetHistoryAsync(2, 2024, null, null, null, 2, 20);
            Check(empty.Items.Count == 0 && empty.TotalRecords == 3, "single-round-trip history retains total on empty page");
            var cancelled = await history.GetHistoryAsync(2, 2024, "01", "000001", "C", 1, 20);
            Check(cancelled.TotalRecords == 1 && cancelled.Items[0].Id == 4, "history department/employee/status filters preserved");
            Check((await history.GetHistoryAsync(12, 2025, null, null, null, 1, 20)).Items.Single().Id == 6, "December upper bound crosses year correctly");
            Check((await history.GetHistoryAsync(12, 9999, null, null, null, 1, 20)).Items.Single().Id == 7, "SQL datetime maximum remains selectable");
            Check((await history.GetHistoryAsync(0, 0, null, null, null, 1, 20)).TotalRecords == 0
                && (await history.GetHistoryAsync(13, 2026, null, null, null, 1, 20)).TotalRecords == 0, "invalid month/year retain prior empty-result behavior");
            Console.WriteLine($"ALL {passed} REVIEW SQL CHECKS PASSED (tempdb fixtures only)");
        }
        finally { await Exec($"EXEC tempdb.sys.sp_executesql N'DROP SEQUENCE IF EXISTS dbo.{sequence}';"); }
    }
}

public class ReviewFixtureDb : DispatchProxy
{
    public IDbHelper Target { get; set; } = null!;
    public SqlConnection Connection { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args)
    {
        args ??= [];
        args[0] = ((string)args[0]!).Replace("dbo.VwLichSuNhanVienNghiPhep", "#ReviewHistory");
        var parameters = method!.GetParameters();
        for (int i = 0; i < parameters.Length; i++) if (parameters[i].Name == "connection") args[i] = Connection;
        return method.Invoke(Target, args);
    }
}
