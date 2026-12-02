using System.Reflection;
using System.Security.Claims;
using System.Text.Json;
using HrmsApi.Constants;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class ApprovalSqlChecks
{
    public static async Task Run()
    {
        var config = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory())
            .AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json", optional: true)
            .AddInMemoryCollection(new Dictionary<string, string?>
            { ["Database:ConnectionTimeoutSeconds"] = "8", ["Database:CommandTimeoutSeconds"] = "20" }).Build();
        var real = new DbHelper(config);
        await using var connection = await real.CreateConnectionAsync();
        string suffix = Guid.NewGuid().ToString("N"), prefix = "##Approval_" + suffix + "_", sequence = "Approval_" + suffix;
        var tables = new[] { "NhanVienNghiPhep", "PhanCongCa", "CaLamViec", "LoaiNghiPhep", "NhanVien" };
        string Rewrite(string sql)
        {
            sql = sql.Replace("dbo.XepCa_PhanCongCaSequence", "tempdb.dbo." + sequence);
            foreach (var table in tables) sql = sql.Replace("dbo." + table, prefix + table);
            return sql;
        }
        async Task Exec(string sql, SqlTransaction? tx = null)
        { await using var cmd = new SqlCommand(Rewrite(sql), connection, tx); await cmd.ExecuteNonQueryAsync(); }
        async Task<int> Count(string sql)
        { await using var cmd = new SqlCommand(Rewrite(sql), connection); return Convert.ToInt32(await cmd.ExecuteScalarAsync()); }
        int passed = 0;
        void Check(bool ok, string label) { if (!ok) throw new Exception(label); passed++; Console.WriteLine("PASS SQL " + label); }
        IXepCaData Data(SqlConnection conn)
        {
            var helper = DispatchProxy.Create<IDbHelper, ApprovalFixtureDb>();
            var fixture = (ApprovalFixtureDb)(object)helper;
            fixture.Target = real; fixture.Connection = conn; fixture.Rewrite = Rewrite;
            return new XepCaData(helper, new AdoNetExecute(helper, config));
        }
        var data = Data(connection);
        var uow = new ApprovalSqlUow(connection);
        XepCaServices Service(IXepCaData repository, IUnitOfWorks unit) => new(repository,
            NullLogger<XepCaServices>.Instance, unit,
            new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = new(new ClaimsIdentity(
                new[] { new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim(ClaimTypes.Role, "0"), new Claim("MaNhanVien", "999999") }, "test")) } },
            config, new ApprovalTime());
        var service = Service(data, uow);
        async Task<long> Seed(DateTime from, DateTime to, string schedules = "")
        {
            await Exec("DELETE dbo.PhanCongCa; DELETE dbo.NhanVienNghiPhep;");
            await using var cmd = new SqlCommand(Rewrite("""
                INSERT dbo.NhanVienNghiPhep (MaNhanVien,MaBoPhan,MaChucVu,NgayDangKyLichNghi,TuNgay,DenNgay,LyDoNghi,LoaiNghiPhep,SoNgayNghi,TinhTrang)
                OUTPUT inserted.Id VALUES ('000001','01','CV01','20261030',@From,@To,N'Test','AL',4,'N');
                """), connection);
            cmd.Parameters.AddWithValue("@From", from); cmd.Parameters.AddWithValue("@To", to);
            long id = Convert.ToInt64(await cmd.ExecuteScalarAsync());
            if (schedules.Length > 0) await Exec(schedules);
            return id;
        }
        const string morning = "INSERT dbo.PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,MaChucVu,ThoiGianBatDau,ThoiGianKetThuc,GioCongChuan,HeSoCa,TrangThai,NguonPhanCong,CreatedAt,CreatedBy,IsLocked) VALUES (1,'20261030','000001','M6','01','CV01','20261030 06:00','20261030 12:00',6,1,'4','2','20261001','creator',1);";
        try
        {
            // All data/schema changes are isolated in tempdb; production tables are never used.
            await Exec($"EXEC tempdb.sys.sp_executesql N'CREATE SEQUENCE dbo.{sequence} AS bigint START WITH 1000';");
            await Exec("""
                CREATE TABLE dbo.NhanVien (MaNhanVien char(6) NOT NULL PRIMARY KEY);
                CREATE TABLE dbo.LoaiNghiPhep (MaLoaiNghi char(2) NOT NULL PRIMARY KEY,TrangThai bit NOT NULL);
                CREATE TABLE dbo.CaLamViec (MaCa char(5) PRIMARY KEY,MaBoPhan char(2),IsActive bit NOT NULL,GioBatDau time,GioKetThuc time,QuaNgay bit);
                CREATE TABLE dbo.NhanVienNghiPhep (
                    Id bigint IDENTITY PRIMARY KEY,MaNhanVien char(6) NOT NULL,MaBoPhan char(2),MaChucVu char(4),
                    NgayDangKyLichNghi date NOT NULL,TuNgay datetime NOT NULL,DenNgay datetime NOT NULL,
                    LyDoNghi nvarchar(max) NOT NULL,LoaiNghiPhep char(2) NOT NULL,SoNgayNghi numeric(5,2) NOT NULL,
                    NgayDuyet datetime,NguoiDuyetDon char(6),TinhTrang char(1) NOT NULL,
                    CreatedBy nvarchar(20),CreatedAt datetime,UpdatedAt nvarchar(20),UpdatedBy datetime);
                CREATE TABLE dbo.PhanCongCa (
                    Id bigint NOT NULL,NgayLamViec date NOT NULL,MaNhanVien char(6) NOT NULL,MaNhanVienThaThe char(6),
                    MaCa char(5) NOT NULL,MaLoaiNghiPhep char(2),ToanCa bit,MaBoPhan char(2),MaChucVu char(4),
                    ThoiGianBatDau datetime NOT NULL,ThoiGianKetThuc datetime NOT NULL,GioCongChuan numeric(5,2) NOT NULL,
                    HeSoCa numeric(3,2) NOT NULL,TrangThai char(1) NOT NULL,NguonPhanCong char(1) NOT NULL,GhiChu nvarchar(500),
                    CreatedAt datetime2(0) NOT NULL,CreatedBy varchar(50),UpdatedAt datetime2(0),UpdatedBy varchar(50),IsLocked bit NOT NULL,
                    PRIMARY KEY(Id,NgayLamViec));
                """);
            await Exec($"CREATE UNIQUE INDEX UX_ApprovalDays ON {prefix}PhanCongCa(MaNhanVien,NgayLamViec) WHERE TrangThai<>'5';");
            await Exec("""
                INSERT dbo.NhanVien VALUES('000001'),('999999'); INSERT dbo.LoaiNghiPhep VALUES('AL',1);
                INSERT dbo.CaLamViec VALUES('M6','01',1,'06:00','12:00',0),('DO000','-1',1,'00:00','00:00',0);
                """);
            var day = new DateTime(2026, 10, 30);
            long id = await Seed(day.AddHours(6), day.AddHours(10), morning);
            var result = await service.DuyetDonNghiPhepAsync(new() { Id = id });
            Check(result.IsResults && result.Data!.SoPhanCongCapNhat == 1, "scheduled leave approval succeeds");
            var shifts = await data.GetCaLamViecDonNghiPhepAsync("000001", day, null);
            Check(shifts.Count == 1 && shifts[0].MaCa == "M6" && shifts[0].GioBatDau == "06:00:00"
                && shifts[0].GioKetThuc == "12:00:00" && shifts[0].QuaDem == false,
                "leave-form query uses catalogue hours despite modified schedule times");
            Check((await data.GetCaLamViecDonNghiPhepAsync("000001", day.AddDays(1), null)).Count == 0
                && (await data.GetCaLamViecDonNghiPhepAsync("999999", day, null)).Count == 0,
                "leave-form query matches exact employee and work date");
            Check((await data.GetCaLamViecDonNghiPhepAsync("000001", day, "02")).Count == 0,
                "leave-form HOD scope enforced in SQL");
            await Exec("UPDATE dbo.CaLamViec SET GioBatDau='22:00',GioKetThuc='06:00',QuaNgay=1 WHERE MaCa='M6';");
            shifts = await data.GetCaLamViecDonNghiPhepAsync("000001", day, null);
            Check(shifts[0].QuaDem == true && shifts[0].GioBatDau == "22:00:00" && shifts[0].GioKetThuc == "06:00:00",
                "leave-form QuaDem maps directly from CaLamViec.QuaNgay");
            await Exec("UPDATE dbo.CaLamViec SET GioBatDau='06:00',GioKetThuc='12:00',QuaNgay=0 WHERE MaCa='M6'; UPDATE dbo.PhanCongCa SET TrangThai='5';");
            Check((await data.GetCaLamViecDonNghiPhepAsync("000001", day, null)).Count == 0, "leave-form excludes cancelled schedule");
            await Exec("UPDATE dbo.PhanCongCa SET TrangThai='4';");
            Check(await Count("SELECT COUNT(*) FROM dbo.PhanCongCa WHERE MaLoaiNghiPhep='AL' AND ToanCa=0 AND ThoiGianBatDau='20261030 10:00' AND ThoiGianKetThuc='20261030 12:00' AND GioCongChuan=6 AND IsLocked=1 AND TrangThai='4' AND NguonPhanCong='2' AND CreatedBy='creator'") == 1,
                "partial shift persists and preserves schedule metadata");
            Check(await Count("SELECT COUNT(*) FROM dbo.NhanVienNghiPhep WHERE TinhTrang='A' AND NguoiDuyetDon='999999' AND NgayDuyet='20261030 10:00' AND UpdatedAt='tester' AND UpdatedBy='20261030 10:00' AND SoNgayNghi=4") == 1,
                "approval audit respects inverted SQL column types and preserves registered leave days");
            Check((await service.DuyetDonNghiPhepAsync(new() { Id = id })).Message == NghiPhepConstants.LeaveNotPending,
                "reapproval rejected without duplicate work rows");
            id = await Seed(day.AddHours(10), day.AddHours(12), morning);
            Check((await service.DuyetDonNghiPhepAsync(new() { Id = id })).IsResults
                && await Count("SELECT COUNT(*) FROM dbo.PhanCongCa WHERE ThoiGianBatDau='20261030 06:00' AND ThoiGianKetThuc='20261030 10:00' AND ToanCa=0") == 1,
                "two-hour end-of-shift leave persists");
            var first = new DateTime(2026, 11, 1);
            id = await Seed(first, first.AddDays(3));
            result = await service.DuyetDonNghiPhepAsync(new() { Id = id });
            Check(result.IsResults && result.Data!.SoPhanCongTaoMoi == 4 && await Count("SELECT COUNT(*) FROM dbo.PhanCongCa") == 4,
                "01-04 November produces four unscheduled records");
            shifts = await data.GetCaLamViecDonNghiPhepAsync("000001", first, null);
            Check(shifts.Count == 1 && shifts[0].MaCa == "00000" && shifts[0].GioBatDau == null
                && shifts[0].GioKetThuc == null && shifts[0].QuaDem == null, "leave-form LEFT JOIN preserves 00000 without catalogue entry");
            Check(await Count("SELECT COUNT(*) FROM dbo.PhanCongCa WHERE MaCa='00000' AND MaLoaiNghiPhep='AL' AND ToanCa=1 AND ThoiGianBatDau=NgayLamViec AND ThoiGianKetThuc=NgayLamViec AND MaBoPhan='01' AND MaChucVu='CV01' AND GioCongChuan=0") == 4,
                "inserted rows use request department/position and midnight times");
            id = await Seed(first.AddHours(10), first.AddDays(3).AddHours(10), """
                INSERT dbo.PhanCongCa(Id,NgayLamViec,MaNhanVien,MaCa,MaBoPhan,ThoiGianBatDau,ThoiGianKetThuc,GioCongChuan,HeSoCa,TrangThai,NguonPhanCong,CreatedAt,IsLocked)
                VALUES(1,'20261101','000001','M6','01','20261101 06:00','20261101 12:00',6,1,'2','1','20261030',1),
                      (2,'20261104','000001','M6','01','20261104 06:00','20261104 12:00',6,1,'2','1','20261030',1);
                """);
            result = await service.DuyetDonNghiPhepAsync(new() { Id = id });
            Check(result.IsResults && result.Data!.SoPhanCongCapNhat == 2 && result.Data.SoPhanCongTaoMoi == 2,
                "mixed batch updates endpoints and inserts interior dates");
            Check(await Count("SELECT COUNT(*) FROM dbo.PhanCongCa WHERE (NgayLamViec='20261101' AND ThoiGianBatDau='20261101 06:00' AND ThoiGianKetThuc='20261101 10:00' AND ToanCa=0) OR (NgayLamViec='20261104' AND ThoiGianBatDau='20261104 10:00' AND ThoiGianKetThuc='20261104 12:00' AND ToanCa=0)") == 2,
                "boundary classification persists in SQL");
            // Force a conflict after the approval UPDATE; the transaction must restore both tables.
            id = await Seed(day.AddHours(6), day.AddHours(10), morning);
            await uow.BeginTransactionAsync();
            try
            {
                var request = (await data.GetLeaveForApprovalAsync(id, uow))!;
                var change = new LeaveApprovalChange { Id = 1, NgayLamViec = day, OriginalStart = day.AddHours(5), OriginalEnd = day.AddHours(12),
                    ThoiGianBatDau = day.AddHours(10), ThoiGianKetThuc = day.AddHours(12), ToanCa = false };
                await data.SaveLeaveApprovalAsync(request, JsonSerializer.Serialize(new[] { change }), "999999", "tester", day, uow);
                throw new Exception("Conflict was not detected");
            }
            catch (SqlException ex) when (ex.Number == 51000) { await uow.RollbackAsync(); }
            Check(await Count("SELECT COUNT(*) FROM dbo.NhanVienNghiPhep WHERE TinhTrang='N' AND NgayDuyet IS NULL") == 1
                && await Count("SELECT COUNT(*) FROM dbo.PhanCongCa WHERE MaLoaiNghiPhep IS NULL AND ThoiGianBatDau='20261030 06:00'") == 1,
                "SQL conflict rolls back approval and schedule changes");
            // Two independent transactions compete for the same pending request.
            id = await Seed(first, first.AddDays(3));
            await using var other = await real.CreateConnectionAsync();
            var concurrent = Service(Data(other), new ApprovalSqlUow(other));
            var outcomes = await Task.WhenAll(service.DuyetDonNghiPhepAsync(new() { Id = id }), concurrent.DuyetDonNghiPhepAsync(new() { Id = id }));
            Check(outcomes.Count(r => r.IsResults) == 1 && outcomes.Count(r => r.Message == NghiPhepConstants.LeaveNotPending) == 1
                && await Count("SELECT COUNT(*) FROM dbo.PhanCongCa") == 4,
                "concurrent approvals apply once without duplicate schedules");
            Console.WriteLine($"ALL {passed} LEAVE APPROVAL SQL CHECKS PASSED (tempdb fixtures only)");
        }
        finally
        {
            await uow.RollbackAsync();
            foreach (var table in tables) await Exec($"DROP TABLE IF EXISTS {prefix}{table};");
            await Exec($"EXEC tempdb.sys.sp_executesql N'DROP SEQUENCE IF EXISTS dbo.{sequence}';");
        }
    }
}

public class ApprovalFixtureDb : DispatchProxy
{
    public IDbHelper Target { get; set; } = null!;
    public SqlConnection Connection { get; set; } = null!;
    public Func<string, string> Rewrite { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args)
    {
        args ??= [];
        if (method!.Name == "CreateConnectionAsync") return Task.FromResult(Connection);
        args[0] = Rewrite((string)args[0]!);
        var parameters = method.GetParameters();
        for (int i = 0; i < parameters.Length; i++) if (parameters[i].Name == "connection") args[i] = Connection;
        return method.Invoke(Target, args);
    }
}
public sealed class ApprovalSqlUow(SqlConnection connection) : IUnitOfWorks
{
    public SqlConnection? Connection => connection;
    public SqlTransaction? Transaction { get; private set; }
    public async Task BeginTransactionAsync() => Transaction = (SqlTransaction)await connection.BeginTransactionAsync();
    public async Task CommitAsync() { await Transaction!.CommitAsync(); await Transaction.DisposeAsync(); Transaction = null; }
    public async Task RollbackAsync()
    { if (Transaction != null) { await Transaction.RollbackAsync(); await Transaction.DisposeAsync(); Transaction = null; } }
}
