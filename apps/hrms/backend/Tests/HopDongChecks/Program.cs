using System.Reflection;
using System.Security.Claims;
using System.Data;
using System.Data.Common;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.HopDongLaoDong;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Dto.NhanVien;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Repositories;
using HrmsApi.Repositories.HopDongLaoDong;
using HrmsApi.Repositories.NhanVien;
using HrmsApi.Services.HopDongLaoDong;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

static void Check(bool ok, string name) { if (!ok) throw new Exception(name); Console.WriteLine("PASS " + name); }
var uow = new FakeUow();
var repository = DispatchProxy.Create<IHopDongLaoDongData, Stub>();
var employees = DispatchProxy.Create<INhanVienData, Stub>();
var source = new TuyenDungDto { TrangThai = "5", Ho = "Nguyen", TenDem = "Van", Ten = "An", GioiTinh = "1", NgaySinh = new(1990, 1, 1), MaBoPhanDuKien = "01", MaChucVuDuKien = "CV02", NgayBatDauLamViec = new(2026, 1, 3) };
var events = new List<string>();
long maxContractId = 0;
string? insertedContractId = null;
string? idYear = null;
int maxContractNumber = 0;
string[]? numberArguments = null;
bool allowanceFails = false;
bool employeeExists = false;
string? jobError = null;
((Stub)(object)repository).Handler = (name, args) =>
{
    events.Add(name);
    if (name == "GetMaxContractIdAsync") idYear = (string)args[0]!;
    if (name == "InsertAsync") insertedContractId = (string)args[0]!;
    if (name == "GetMaxContractNumberAsync") numberArguments = args.Cast<string>().ToArray();
    if (name == "ValidateAsync" && args[0] is HopDongFields contract && contract.MaBoPhan != null)
        Check(contract.MaBoPhan == source.MaBoPhanDuKien, "contract department maps from reception or direct input");
    if (args.Any(x => x is IUnitOfWorks)) Check(args.Contains(uow), "shared transaction " + name);
    if (name == "InsertEmployeeJobAsync")
        Check((string)args[0]! == "000001" && (string)args[1]! == "01" && (string)args[2]! == "CV02"
            && (DateTime)args[3]! == source.NgayBatDauLamViec && (string)args[4]! == "000002"
            && (string)args[5]! == "tester", "job maps reception fields, manager input and JWT audit");
    return name switch
    {
        "GetMaxContractNumberAsync" => Task.FromResult(maxContractNumber),
        "EmployeeExistsAsync" => Task.FromResult(employeeExists),
        "GetReceptionAsync" => Task.FromResult<TuyenDungDto?>(source),
        "ValidateAsync" => Task.FromResult<string?>(null),
        "GetMaxContractIdAsync" => Task.FromResult(maxContractId),
        "InsertAsync" => Task.FromResult(insertedContractId),
        "InsertAllowancesAsync" => Task.FromResult(allowanceFails ? 0 : ((IReadOnlyCollection<CreateHopDongPhuCapInput>)args[1]!).Count),
        "GetDetailAsync" => Task.FromResult<HopDongDetailDto?>(new() { Id = insertedContractId!, TrangThaiHopDong = "DRAFT", SoHopDongLaoDong = "TEST" }),
        "LinkReceptionAsync" => Task.FromResult(1),
        "InsertEmployeeJobAsync" => Task.FromResult(jobError),
        _ => throw new Exception(name)
    };
};
((Stub)(object)employees).Handler = (name, args) =>
{
    events.Add(name);
    Check(args.Contains(uow), "employee shared transaction");
    return name switch
    {
        "GenerateCodeAsync" => Task.FromResult<string?>("000001"),
        "ValidateMasterCodeAsync" => Task.FromResult(0),
        "InsertAsync" => Task.FromResult<string?>(((NhanVienCreateInput)args[1]!).MaNhanVien),
        _ => throw new Exception(name)
    };
};
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier, "tester"), new Claim("maNhanVien", "000002") }, "test")) } };
var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?> { ["HopDong:ActiveEmployeeStatus"] = "1", ["HopDong:ProbationContractType"] = "HD001" }).Build();
var service = new HopDongLaoDongServices(repository, employees, uow, context, config, NullLogger<HopDongLaoDongServices>.Instance);
CreateHopDongThuViecTuTiepNhanInput Input() => new()
{
    TiepNhanId = 1, SoHopDongLaoDong = "TEST", MaLoaiHopDong = "HD001", MaChucVu = "CV01",
    MaNhanVienQuanLy = "000002",
    NgayKyHopDong = new(2026, 1, 1), NgayBatDau = new(2026, 1, 2), NgayKetThuc = new(2026, 3, 2),
    PhuCaps = new() { new() { MaPhuCap = "PC001", SoTien = 10 }, new() { MaPhuCap = "PC002", SoTien = 20, TyLe = 5, MucTinh = 1, GhiChu = "Test" } },
    ThongTinNhanVienBoSung = new() { DanToc = "DT001", TonGiao = "TG001", NoiSinh = "NS001", DiaChiThuongTru = "Test", TrinhDoHocVan = "HV001", TrinhDoChuyenMon = "CM001", CCCD = "012345678901", NgayCap = new(2020, 1, 1), NoiCap = "NC001" }
};
source.TrangThai = "2";
var result = await service.CreateFromReceptionAsync(Input());
Check(!result.Success && result.Message == "TIEPNHAN_INVALID_STATUS" && !events.Contains("GenerateCodeAsync") && uow.Rollbacks == 1, "invalid reception rolls back before employee creation");
events.Clear(); source.TrangThai = "5"; source.MaNhanVien = "000001"; employeeExists = true;
result = await service.CreateFromReceptionAsync(Input());
Check(!result.Success && result.Message == "EMPLOYEE_ALREADY_CREATED" && !events.Contains("GenerateCodeAsync"), "linked reception cannot create again");
events.Clear(); employeeExists = false; allowanceFails = true;
result = await service.CreateFromReceptionAsync(Input());
Check(!result.Success && result.Message == "HOPDONG_PHUCAP_CREATE_FAILED" && uow.Commits == 0 && uow.Rollbacks == 3 && !events.Contains("LinkReceptionAsync"), "allowance failure rolls back whole operation");
events.Clear(); allowanceFails = false;
result = await service.CreateFromReceptionAsync(Input());
Check(events.Count(x => x == "InsertAllowancesAsync") == 1, "one database call for multiple allowances");
Check(result.Success && uow.Commits == 1 && events.Last() == "LinkReceptionAsync", "successful conversion commits after link");
Check(!events.Contains("GenerateCodeAsync") && result.Data!.MaNhanVien == source.MaNhanVien
    && result.Data.MaBoPhan == source.MaBoPhanDuKien, "contract reuses employee code and returns reception department");
Check(events.IndexOf("InsertEmployeeJobAsync") < events.IndexOf("ValidateAsync"), "job created before contract");
events.Clear(); jobError = "EMPLOYEE_MANAGER_INVALID";
var rollbackBeforeJobFailure = uow.Rollbacks;
result = await service.CreateFromReceptionAsync(Input());
Check(!result.Success && result.Message == jobError && uow.Rollbacks == rollbackBeforeJobFailure + 1
    && uow.Commits == 1 && !events.Contains("ValidateAsync") && !events.Contains("LinkReceptionAsync"), "job failure rolls back employee and prevents contract/link writes");
jobError = null;
events.Clear(); var missingManager = Input(); missingManager.MaNhanVienQuanLy = " ";
result = await service.CreateFromReceptionAsync(missingManager);
Check(result.Message == "INVALID_INPUT" && events.Count == 0, "manager is mandatory before database access");
Check(!HopDongLaoDongServices.CanTransition("DRAFT", "ACTIVE") && !HopDongLaoDongServices.CanTransition("UNACTIVE", "DRAFT") && HopDongLaoDongServices.CanTransition("PENDING", "SIGNED"), "workflow rejects bypass and terminal reversal");
var invalid = Input(); invalid.NgayKetThuc = new(2025, 1, 1);
result = await service.CreateFromReceptionAsync(invalid);
Check(result.Message == "HOPDONG_INVALID_DATE" && uow.Commits == 1, "invalid date rejected before writes");
events.Clear(); source.MaNhanVien = null;
result = await service.CreateFromReceptionAsync(Input());
Check(!result.Success && result.Message == "TIEPNHAN_EMPLOYEE_CODE_REQUIRED" && !events.Contains("InsertAsync"), "missing reserved code prevents writes");
Check(insertedContractId == "202600000000001", "reception creates numeric 15-character contract ID");
CreateHopDongInput DirectInput(int year) => new()
{
    MaNhanVien = "000001", MaLoaiHopDong = "07001", SoHopDongLaoDong = "TEST", MaBoPhan = "01",
    NgayKyHopDong = new(year, 1, 1), NgayBatDau = new(year, 1, 2)
};
events.Clear(); maxContractId = 9;
var directResult = await service.CreateAsync(DirectInput(2026));
Check(directResult.Success && directResult.Data!.Id == "202600000000010", "direct creation increments ID in C#");
Check(events.IndexOf("GetMaxContractIdAsync") < events.IndexOf("InsertAsync"), "generate ID before insert");
maxContractId = 0;
directResult = await service.CreateAsync(DirectInput(2027));
Check(directResult.Success && directResult.Data!.Id == "202700000000001" && idYear == "2027", "ID uses signing year");
maxContractId = 99999999998L;
directResult = await service.CreateAsync(DirectInput(2026));
Check(directResult.Success && directResult.Data!.Id == "202699999999999", "last 15-character ID");
events.Clear(); maxContractId = 99999999999L;
var previousRollbacks = uow.Rollbacks;
directResult = await service.CreateAsync(DirectInput(2026));
Check(!directResult.Success && directResult.Message == "HOPDONG_CODE_EXHAUSTED"
    && !events.Contains("InsertAsync") && uow.Rollbacks == previousRollbacks + 1, "exhausted IDs roll back without insert");
maxContractId = 0;
foreach (var (type, symbol) in new[] { ("07001", "HDTV"), ("07002", "HDTH"), ("07003", "HDKTH"), ("07004", "HDCTV") })
{
    maxContractNumber = 0;
    Check(await service.GenerateContractNumberAsync(type, new(2026, 9, 29)) == $"{symbol} - 001/2026", "first number " + type);
    Check(numberArguments!.SequenceEqual(new[] { type, symbol + " - ", "/2026" }), "repository receives type, symbol and signing year");
}
maxContractNumber = 9;
Check(await service.GenerateContractNumberAsync(" 07001 ", new(2027, 1, 1)) == "HDTV - 010/2027", "normalize type and use signing year");
maxContractNumber = 998;
Check(await service.GenerateContractNumberAsync("07001", new(2026, 1, 1)) == "HDTV - 999/2026", "last available number");
async Task ExpectNumberError(string type, DateTime date, string code, bool accessesDatabase)
{
    events.Clear();
    try { await service.GenerateContractNumberAsync(type, date); throw new Exception("Expected " + code); }
    catch (HotChocolate.GraphQLException ex)
    {
        Check(ex.Errors.Single().Code == code, "number error " + code);
        Check(events.Contains("GetMaxContractNumberAsync") == accessesDatabase, "number validation before database access");
    }
}
maxContractNumber = 999;
await ExpectNumberError("07001", new(2026, 1, 1), "HOPDONG_NUMBER_EXHAUSTED", true);
await ExpectNumberError("07005", new(2026, 1, 1), "HOPDONG_INVALID_CONTRACT_TYPE", false);
await ExpectNumberError(" ", new(2026, 1, 1), "HOPDONG_INVALID_CONTRACT_TYPE", false);
await ExpectNumberError("07001", default, "HOPDONG_INVALID_DATE", false);
Check(!string.IsNullOrWhiteSpace(HrmsApi.Common.LoadQuery.SqlLoadQuery("HrmsApi.Sql.HopDongLaoDong.HopDong_MaxContractNumber.sql")), "number SQL embedded resource");
var db = DispatchProxy.Create<IDbHelper, Stub>();
int batchCalls = 0;
((Stub)(object)db).Handler = (name, args) =>
{
    Check(name == "ExecuteScalarAsync", "batch uses common database helper");
    batchCalls++;
    var parameters = (SqlParameter[])args[2]!;
    var sql = (string)args[0]!;
    Check(parameters.Length == 12 && parameters.All(p => p.SqlDbType != System.Data.SqlDbType.Structured), "batch uses scalar parameters without TVP");
    Check(sql.Contains("VALUES (@Id, @MaPhuCap0") && sql.Contains("(@Id, @MaPhuCap1") && !sql.Contains("/*Allowance"), "multi-row INSERT VALUES expanded");
    SqlParameter Param(string name) => parameters.Single(p => p.ParameterName == name);
    Check(Param("@TyLe0").Value == DBNull.Value && Param("@MucTinh0").Value == DBNull.Value && Param("@GhiChu0").Value == DBNull.Value, "nullable allowance fields preserved");
    Check((decimal)Param("@TyLe1").Value == 5m && (int)Param("@MucTinh1").Value == 1 && (string)Param("@GhiChu1").Value == "Test", "allowance values preserved");
    Check(Param("@SoTien0").Precision == 18 && Param("@SoTien0").Scale == 2 && Param("@TyLe1").Precision == 5 && Param("@TyLe1").Scale == 2, "decimal parameters match table precision");
    Check(Param("@GhiChu1").Size == -1 && !sql.Contains("Test"), "notes use nvarchar max parameters");
    Check((string)Param("@Id").Value == "202600000000001", "batch receives contract ID");
    return Task.FromResult(2);
};
var batchRepository = new HopDongLaoDongData(db);
Check(await batchRepository.InsertAllowancesAsync("202600000000001", Input().PhuCaps!, "tester", uow) == 2 && batchCalls == 1, "repository inserts list in one call");
Check(await batchRepository.InsertAllowancesAsync("202600000000001", Array.Empty<CreateHopDongPhuCapInput>(), "tester", uow) == 0 && batchCalls == 1, "empty list skips database");

using var contractRows = new DataTable();
contractRows.Columns.Add("Id", typeof(string));
contractRows.Columns.Add("MaBoPhan", typeof(string));
contractRows.Columns.Add("TenBoPhan", typeof(string));
contractRows.Columns.Add("LuongCoBan", typeof(decimal));
contractRows.Columns.Add("LuongPhuCap", typeof(decimal));
contractRows.Rows.Add("HD03", "01", "Khoa Noi", 10000000m, 1200000m);
contractRows.Rows.Add("HD02", "02", "Khoa Ngoai", 9000000m, DBNull.Value);
contractRows.Rows.Add("HD01", DBNull.Value, DBNull.Value, 8000000m, DBNull.Value);
using var allowanceRows = new DataTable();
allowanceRows.Columns.Add("MaHopDong", typeof(string));
allowanceRows.Columns.Add("MaPhuCap", typeof(string));
allowanceRows.Columns.Add("TenPhuCap", typeof(string));
allowanceRows.Columns.Add("SoTien", typeof(decimal));
allowanceRows.Columns.Add("IsActive", typeof(bool));
allowanceRows.Rows.Add("HD02", "PC01", "Phu cap cu", 300000m, false);
allowanceRows.Rows.Add("HD03", "PC01", "Phu cap cu", 500000m, true);
allowanceRows.Rows.Add("HD03", "PC02", "Phu cap moi", 700000m, true);
var historyDb = DispatchProxy.Create<IDbHelper, Stub>();
using var historyReader = new DataTableReader([contractRows, allowanceRows]);
var historyCalls = 0;
((Stub)(object)historyDb).Handler = (name, args) =>
{
    historyCalls++;
    Check(name == "ExecuteReaderAsync" && ((SqlParameter[])args[3]!).Single().Value.Equals("000001"), "history reads both result sets with an employee parameter");
    return ((Func<DbDataReader, Task<List<HopDongDto>>>)args[1]!)(historyReader);
};
var history = await new HopDongLaoDongData(historyDb).GetHistoryAsync("000001");
Check(historyCalls == 1 && history.Select(contract => contract.Id).SequenceEqual(["HD03", "HD02", "HD01"]), "history loads all allowances in one command and keeps contract order");
Check(history[0].TenBoPhan == "Khoa Noi" && history[0].LuongCoBan == 10000000m && history[0].LuongPhuCap == 1200000m, "history maps department and stored salary");
Check(history[0].PhuCaps is [{ SoTien: 500000m }, { TenPhuCap: "Phu cap moi", SoTien: 700000m }], "history groups allowances by contract");
Check(history[1].PhuCaps is [{ IsActive: false, SoTien: 300000m }] && history[2].PhuCaps is [], "history preserves inactive allowances and empty allowance lists");

var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization(); services.AddSingleton<IHopDongLaoDongServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
    .AddTypeExtension<HrmsApi.Controllers.TuyenDung.TuyenDungQueries>().AddTypeExtension<HopDongLaoDongQueries>().AddTypeExtension<HopDongLaoDongMutation>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString().ReplaceLineEndings("\n");
foreach (var field in new[] { "taoSoHopDongLaoDong", "danhSachNhanSuNhanViec", "thongTinNhanSuNhanViec", "danhSachHopDong", "thongTinHopDong", "kiemTraThoiHanHopDong", "createHopDong(", "chuyenTrangThaiHopDong", "createHopDongThuViecTuTiepNhan" })
    Check(schema.Contains(field), "schema field " + field);
Check(schema.Contains("ngayKyHopDong: Date!") && schema.Contains("success: Boolean!"), "GraphQL date and response contract");
Check(schema.Contains("maNhanVienQuanLy: String!"), "GraphQL requires manager code");
Check(schema.Contains("maBoPhan: String"), "GraphQL exposes optional department field");
Check(schema.Contains("lichSuHopDongLaoDong(maNhanVien: String!): [HopDongDto!]!"), "GraphQL contract history requires an employee code and returns a list");
Check(schema.Contains("tenBoPhan: String") && schema.Contains("phuCaps: [HopDongPhuCapDto!]\n"), "GraphQL exposes department and allowances on history");
Check(schema.Contains("phuCaps: [HopDongPhuCapDto!]!"), "GraphQL preserves non-null detail allowances");
Console.WriteLine("Offline checks passed. SQL Server integration remains a deployment check.");

public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? targetMethod, object?[]? args) => Handler(targetMethod!.Name, args ?? Array.Empty<object?>());
}
public class FakeUow : IUnitOfWorks
{
    public SqlConnection? Connection => null;
    public SqlTransaction? Transaction => null;
    public int Commits, Rollbacks;
    public Task BeginTransactionAsync() => Task.CompletedTask;
    public Task CommitAsync() { Commits++; return Task.CompletedTask; }
    public Task RollbackAsync() { Rollbacks++; return Task.CompletedTask; }
}

