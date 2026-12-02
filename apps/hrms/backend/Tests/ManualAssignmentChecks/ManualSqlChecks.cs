using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

public static class ManualSqlChecks
{
    public static async Task Run()
    {
        int passed = 0;
        void Check(bool condition, string label) { if (!condition) throw new Exception(label); passed++; Console.WriteLine("PASS SQL " + label); }
        var testConnection = Environment.GetEnvironmentVariable("HRMS_MANUAL_SQL_TEST_CONNECTION")
            ?? throw new InvalidOperationException("Set HRMS_MANUAL_SQL_TEST_CONNECTION to a dedicated CodexHrmsManual_ LocalDB instance.");
        var builder = new SqlConnectionStringBuilder(testConnection);
        if (!builder.DataSource.StartsWith(@"(localdb)\CodexHrmsManual_", StringComparison.OrdinalIgnoreCase)
            || !string.Equals(builder.InitialCatalog, "tempdb", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("SQL fixture requires a dedicated CodexHrmsManual_ LocalDB instance and tempdb catalog.");
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = testConnection,
            ["ConnectionStrings:AzureConnection"] = testConnection,
            [DatabaseDefaults.ConnectionTimeoutKey] = "8"
        }).Build();
        var helper = new DbHelper(config);
        var data = new XepCaData(helper, new AdoNetExecute(helper, config), config);
        await using var connection = await helper.CreateConnectionAsync();
        string Rewrite(string sql) => sql.Replace("#ManualSchedules", "dbo.PhanCongCa").Replace("#ManualNhanVien", "dbo.NhanVien")
            .Replace("#ManualCaLamViec", "dbo.CaLamViec").Replace("#ManualBoPhan", "dbo.BoPhan").Replace("#ManualChucVu", "dbo.ChucVu");
        async Task Exec(string sql)
        { await using var command = new SqlCommand(Rewrite(sql), connection); await command.ExecuteNonQueryAsync(); }
        async Task<int> Scalar(string sql)
        { await using var command = new SqlCommand(Rewrite(sql), connection); return Convert.ToInt32(await command.ExecuteScalarAsync()); }
        // Fail closed if an instance already has objects with these names; never replace them.
        Check(await Scalar("""
            SELECT COUNT(*) FROM sys.objects WHERE schema_id=SCHEMA_ID('dbo') AND name IN
            ('PhanCongCa','NhanVien','CaLamViec','BoPhan','ChucVu','XepCa_PhanCongCaSequence');
            """) == 0, "isolated LocalDB fixture starts without application objects");
        PhanCongCaManualInput Row(long? id = null, string employee = "000001", int day = 4) => new()
        {
            Id = id, MaNhanVien = employee, NgayLamViec = new(2026, 11, day), MaCa = "M6", MaBoPhan = "01", MaChucVu = "CV01",
            ThoiGianBatDau = new(2026, 11, day, 6, 0, 0), ThoiGianKetThuc = new(2026, 11, day, 12, 0, 0)
        };
        async Task<List<PhanCongCaManualRowDto>> Save(params PhanCongCaManualInput[] rows)
        {
            await using var uow = new UnitOfWorks(helper);
            await uow.BeginTransactionAsync();
            try
            {
                var result = await data.SavePhanCongCaManualAsync(rows,"manualTester",new DateTime(2026,11,4,10,0,0),uow,default);
                await uow.CommitAsync();
                return result;
            }
            catch { await uow.RollbackAsync(); throw; }
        }
        async Task Reject(string error, string label, params PhanCongCaManualInput[] rows)
        {
            int before = await Scalar("SELECT COUNT(*) FROM dbo.PhanCongCa;");
            try { await Save(rows); throw new Exception("Expected rejection: " + label); }
            catch (SqlException ex) when (ex.Number == SqlErrorNumbers.BusinessRule && ex.Message == error)
            { Check(await Scalar("SELECT COUNT(*) FROM dbo.PhanCongCa;") == before, label + " rejects and rolls back whole batch"); }
        }
        try
        {
            // The instance is created only for this suite; all fixture objects live in its tempdb.
            await Exec("CREATE SEQUENCE dbo.XepCa_PhanCongCaSequence AS bigint START WITH 1000;");
            await Exec("""
                CREATE TABLE #ManualNhanVien (MaNhanVien char(6) PRIMARY KEY);
                CREATE TABLE #ManualCaLamViec (MaCa char(5) PRIMARY KEY);
                CREATE TABLE #ManualBoPhan (MaBoPhan char(2) PRIMARY KEY);
                CREATE TABLE #ManualChucVu (MaChucVu char(4) PRIMARY KEY);
                CREATE TABLE #ManualSchedules (
                    Id bigint NOT NULL,NgayLamViec date NOT NULL,MaNhanVien char(6) NOT NULL,MaNhanVienThaThe char(6),
                    MaCa char(5) NOT NULL,MaLoaiNghiPhep char(2),ToanCa bit,MaBoPhan char(2),MaChucVu char(4),
                    ThoiGianBatDau datetime NOT NULL,ThoiGianKetThuc datetime NOT NULL,GioCongChuan numeric(5,2) NOT NULL,
                    HeSoCa numeric(3,2) NOT NULL,TrangThai char(1) NOT NULL,NguonPhanCong char(1) NOT NULL,GhiChu nvarchar(500),
                    CreatedAt datetime2(0) NOT NULL,CreatedBy varchar(50),UpdatedAt datetime2(0),UpdatedBy varchar(50),IsLocked bit NOT NULL,
                    PRIMARY KEY(Id,NgayLamViec));
                CREATE UNIQUE INDEX UX_ManualDay ON #ManualSchedules(MaNhanVien,NgayLamViec) WHERE TrangThai<>'5';
                INSERT #ManualNhanVien VALUES('000001'),('000002'),('000003');
                INSERT #ManualCaLamViec VALUES('M6'),('N1'); INSERT #ManualBoPhan VALUES('01'); INSERT #ManualChucVu VALUES('CV01');
                """);
            await Exec("""
                INSERT dbo.PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,ThoiGianBatDau,ThoiGianKetThuc,GioCongChuan,HeSoCa,TrangThai,NguonPhanCong,CreatedAt,IsLocked)
                VALUES(42,'20261102','000003','M6','20261102 06:00','20261102 12:00',6,2,'2','2','20261101',1);
                """);
            var updateOnly = await Save(Row(42,employee:"000003",day:3));
            Check(updateOnly.Count==1 && updateOnly[0].Id==42 && updateOnly[0].ThaoTac=="UPDATE", "update-only batch preserves ID");
            var inserted = await Save(Row(), Row(employee: "000002"));
            Check(inserted.Count == 2 && inserted[0].Id != inserted[1].Id && inserted[0].ViTri == 0 && inserted[1].ViTri == 1
                && inserted.All(r => r.ThaoTac == "INSERT"), "bulk insert generates unique shared-sequence IDs in input order");
            Check(await Scalar("""
                SELECT COUNT(*) FROM dbo.PhanCongCa WHERE GioCongChuan=8 AND HeSoCa=1 AND TrangThai='1' AND NguonPhanCong='M'
                AND ToanCa=1 AND IsLocked=1 AND CreatedBy='manualTester' AND CreatedAt='20261104 10:00'
                AND MaLoaiNghiPhep IS NULL AND MaNhanVienThaThe IS NULL AND UpdatedAt IS NULL;
                """) == 2, "all insert defaults and audit columns match contract");
            long id = inserted[0].Id;
            await Exec($"UPDATE dbo.PhanCongCa SET MaNhanVienThaThe='000003',MaLoaiNghiPhep='AL',ToanCa=0,GhiChu=N'keep',CreatedBy='creator',CreatedAt='20261101',IsLocked=0 WHERE Id={id};");
            var mixed = await Save(Row(id,day:5), Row(employee:"000003"));
            Check(mixed[0].Id == id && mixed[0].ThaoTac == "UPDATE" && mixed[1].ThaoTac == "INSERT", "mixed batch updates existing ID and inserts new ID");
            Check(await Scalar($"""
                SELECT COUNT(*) FROM dbo.PhanCongCa WHERE Id={id} AND NgayLamViec='20261105'
                AND MaNhanVienThaThe='000003' AND MaLoaiNghiPhep='AL' AND ToanCa=0 AND GhiChu=N'keep'
                AND CreatedBy='creator' AND CreatedAt='20261101' AND IsLocked=0 AND UpdatedBy='manualTester'
                AND UpdatedAt='20261104 10:00' AND GioCongChuan=8 AND HeSoCa=1 AND TrangThai='1' AND NguonPhanCong='M';
                """) == 1, "date changes and defaults update while unrelated columns and creation audit survive");
            var night = Row(employee:"000001",day:6); night.MaCa="N1"; night.ThoiGianBatDau=new(2026,11,6,22,0,0); night.ThoiGianKetThuc=new(2026,11,7,6,0,0);
            var nextDay = Row(employee:"000001",day:7); nextDay.ThoiGianBatDau=new(2026,11,7,5,0,0);
            await Reject(ManualAssignmentConstants.Overlap,"in-batch overnight overlap",night,nextDay);
            await Save(night);
            await Reject(ManualAssignmentConstants.Overlap,"overlap with existing overnight schedule",nextDay);
            await Reject(ErrorMessagesCode.XepCa.Duplicate,"duplicate employee/day in same batch",Row(day:8),Row(day:8));
            await Reject(ErrorMessagesCode.XepCa.Duplicate,"existing employee/day",Row(day:5));
            await Reject(ManualAssignmentConstants.NotFound,"nonexistent ID is never inserted",Row(999999,day:8),Row(employee:"000002",day:8));
            await Reject(ManualAssignmentConstants.EmployeeMismatch,"cannot reassign ID to different employee",Row(id,employee:"000002",day:8));
            var badReference=Row(day:8); badReference.MaCa="BAD";
            await Reject(ManualAssignmentConstants.InvalidReference,"invalid reference",badReference);
            await Exec($"UPDATE dbo.PhanCongCa SET TrangThai='4' WHERE Id={id};");
            await Reject(ManualAssignmentConstants.NotEditable,"locked status",Row(id,day:8));
            await Exec($"UPDATE dbo.PhanCongCa SET TrangThai='3' WHERE Id={id};");
            await Reject(ManualAssignmentConstants.NotEditable,"confirmed status",Row(id,day:8));
            await Exec($"UPDATE dbo.PhanCongCa SET TrangThai='5' WHERE Id={id};");
            await Reject(ManualAssignmentConstants.NotEditable,"cancelled status",Row(id,day:8));
            await Save(Row(day:5));
            Check(await Scalar("SELECT COUNT(*) FROM dbo.PhanCongCa WHERE NgayLamViec='20261105' AND MaNhanVien='000001';") == 2,
                "cancelled row does not prevent new assignment");
            // Seed a second partition/date with the same Id, which the partitioned PK permits.
            await Exec($"""
                INSERT dbo.PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,ThoiGianBatDau,ThoiGianKetThuc,GioCongChuan,HeSoCa,TrangThai,NguonPhanCong,CreatedAt,IsLocked)
                VALUES({id},'20261109','000001','M6','20261109 06:00','20261109 12:00',8,1,'1','M','20261101',1);
                """);
            await Reject(ManualAssignmentConstants.AmbiguousId,"ambiguous partitioned ID",Row(id,day:9));
            await Exec("ALTER TABLE #ManualSchedules ADD CHECK(NgayLamViec<>'20261112');");
            int beforeFailure = await Scalar("SELECT COUNT(*) FROM dbo.PhanCongCa;");
            try { await Save(Row(inserted[1].Id,employee:"000002",day:11),Row(employee:"000002",day:12)); throw new Exception("constraint failure expected"); }
            catch(SqlException ex) when(ex.Number == 547)
            { Check(await Scalar("SELECT COUNT(*) FROM dbo.PhanCongCa;") == beforeFailure
                && await Scalar($"SELECT COUNT(*) FROM dbo.PhanCongCa WHERE Id={inserted[1].Id} AND NgayLamViec='20261104' AND UpdatedAt IS NULL;") == 1, "database failure rolls back updates and inserts together"); }
            var batch = Enumerable.Range(0,1500).Select(i => new PhanCongCaManualInput
            {
                MaNhanVien="000002",MaCa="M6",NgayLamViec=new DateOnly(2027,1,1).AddDays(i),
                ThoiGianBatDau=new DateTime(2027,1,1).AddDays(i).AddHours(6),ThoiGianKetThuc=new DateTime(2027,1,1).AddDays(i).AddHours(12)
            }).ToArray();
            var bulkResult=await Save(batch);
            Check(bulkResult.Count==1500 && bulkResult.Select(r=>r.Id).Distinct().Count()==1500 && bulkResult.Select(r=>r.ViTri).SequenceEqual(Enumerable.Range(0,1500)),
                "1500 rows exceed 2100 scalar-parameter equivalent and cross BulkCopy batch boundary");
            Console.WriteLine($"ALL {passed} MANUAL SQL CHECKS PASSED (tempdb fixtures only)");
        }
        finally
        {
            await Exec("DROP TABLE IF EXISTS dbo.PhanCongCa,dbo.NhanVien,dbo.CaLamViec,dbo.BoPhan,dbo.ChucVu; DROP SEQUENCE IF EXISTS dbo.XepCa_PhanCongCaSequence;");
        }
    }
}
