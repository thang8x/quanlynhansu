using System.Reflection;
using System.Security.Claims;
using HrmsApi.Dto.NhanVien;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NhanVien;
using HrmsApi.Services.NhanVien;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using HotChocolate.Execution;

static void Check(bool ok, string name) { if (!ok) throw new Exception(name); Console.WriteLine("PASS " + name); }
var uow = new FakeUow();
var data = DispatchProxy.Create<INhanVienData, Stub>();
var events = new List<string>();
var source = new TuyenDungDto { MaNhanVien = "000123", TrangThai = "5", Ho = "Nguyen", TenDem = "Van", Ten = "An", NgaySinh = new(1990,1,1), GioiTinh = "1", MaBoPhanDuKien = "01", MaChucVuDuKien = "0001", NgayBatDauLamViec = new(2026,10,1) };
bool exists = false, throwJob = false;
string? jobError = null;
((Stub)(object)data).Handler = (name, args) => {
    events.Add(name);
    Check(args.Contains(uow), "shared transaction " + name);
    if (name == "InsertAsync") {
        var employee = (NhanVienCreateInput)args[1]!;
        Check(employee.MaNhanVien == "000123" && employee.Ho == "Nguyen" && employee.NgayTuyenDung == source.NgayBatDauLamViec, "server maps recruitment source");
    }
    if (name == "InsertJobAsync") {
        Check(uow.Commits == 0 && (string)args[1]! == "01" && (string)args[2]! == "0001" && args[4] == null && (string)args[5]! == "tester", "job mapping and commit order");
        if (throwJob) throw new InvalidOperationException("job failure");
    }
    if (name == "SaveRelatedAsync") {
        var employee = (NhanVienCreateInput)args[1]!;
        Check(uow.Commits == 0 && employee.QuanHe?.Count == 1 && employee.QuaTrinhDaoTao?.Count == 1 && employee.KinhNghiem?.Count == 1, "related lists share employee transaction");
        Check(events.IndexOf("SaveRelatedAsync") > events.IndexOf("InsertJobAsync"), "related lists save after employee and job");
    }
    return name switch {
        "GetRecruitmentAsync" => Task.FromResult<TuyenDungDto?>(source),
        "ExistsAsync" => Task.FromResult(exists),
        "ValidateMasterCodeAsync" => Task.FromResult(0),
        "InsertAsync" => Task.FromResult<string?>("000123"),
        "InsertJobAsync" => Task.FromResult(jobError),
        "SaveRelatedAsync" => Task.CompletedTask,
        _ => throw new Exception(name)
    };
};
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier, "tester") }, "test")) } };
var service = new NhanVienServices(data, uow, context, NullLogger<NhanVienServices>.Instance);
NhanVienTuTuyenDungInput Input() => new() { TuyenDungId = 1, ThongTinNhanVien = new() { DanToc = "DT001", TonGiao = "TG001", NoiSinh = "NS001", DiaChiThuongTru = "Test", TrinhDoHocVan = "HV001", TrinhDoChuyenMon = "CM001", CCCD = "012345678901", NgayCap = new(2020,1,1), NoiCap = "NC001", TrangThaiNhanVien = "1" } };
void Reset() { events.Clear(); uow.Commits = uow.Rollbacks = uow.Begins = 0; }
var result = await service.CreateFromRecruitmentAsync(Input());
Check(result.IsResults && result.Data?.MaNhanVien == "000123" && uow.Begins == 1 && uow.Commits == 1 && uow.Rollbacks == 0, "single transaction commits employee and job");
Reset(); jobError = "EMPLOYEE_MANAGER_INVALID";
result = await service.CreateFromRecruitmentAsync(Input());
Check(!result.IsResults && result.Message == jobError && uow.Commits == 0 && uow.Rollbacks == 1, "job validation rolls back employee");
Reset(); jobError = null; throwJob = true;
result = await service.CreateFromRecruitmentAsync(Input());
Check(!result.IsResults && uow.Commits == 0 && uow.Rollbacks == 1, "job exception rolls back employee");
Reset(); throwJob = false; source.TrangThai = "2";
result = await service.CreateFromRecruitmentAsync(Input());
Check(!result.IsResults && events.SequenceEqual(new[] { "GetRecruitmentAsync" }) && uow.Rollbacks == 1, "reject wrong status before writes");
Reset(); source.TrangThai = "5"; exists = true;
result = await service.CreateFromRecruitmentAsync(Input());
Check(!result.IsResults && result.Message == "EMPLOYEE_ALREADY_CREATED" && !events.Contains("InsertAsync") && uow.Rollbacks == 1, "reject duplicate employee");
Reset(); exists = false; var invalid = Input(); invalid.ThongTinNhanVien.CCCD = "";
result = await service.CreateFromRecruitmentAsync(invalid);
Check(!result.IsResults && !events.Contains("InsertAsync") && uow.Rollbacks == 1, "reuse employee validation before writes");
Reset(); var withRelated = Input();
withRelated.ThongTinNhanVien.QuanHe = [new() { LoaiQuanHe = "M", HoTen = "Nguyen Thi A", SinhNam = 1970 }];
withRelated.ThongTinNhanVien.QuaTrinhDaoTao = [new() { MucDaoTao = "D", ThangNamHoanThanh = "06/2018" }];
withRelated.ThongTinNhanVien.KinhNghiem = [new() { LoaiHinhLamViec = "P", ThangNamBatDau = "01/2020", ThangNamKetThuc = "05/2024" }];
result = await service.CreateFromRecruitmentAsync(withRelated);
Check(result.IsResults && events.Contains("SaveRelatedAsync") && uow.Commits == 1, "save related arrays atomically");
Reset(); var invalidRelated = Input();
invalidRelated.ThongTinNhanVien.KinhNghiem = [new() { LoaiHinhLamViec = "P", ThangNamBatDau = "08/2024", ThangNamKetThuc = "05/2024" }];
result = await service.CreateFromRecruitmentAsync(invalidRelated);
Check(!result.IsResults && !events.Contains("InsertAsync") && uow.Rollbacks == 1, "reject invalid employment period before writes");
Reset(); source.NgaySinh = null;
var missingBirth = Input(); missingBirth.ThongTinNhanVien.NgaySinh = new(1995,2,3);
result = await service.CreateFromRecruitmentAsync(missingBirth);
Check(result.IsResults && missingBirth.ThongTinNhanVien.NgaySinh == new DateTime(1995,2,3), "accept form birth date when recruitment birth date is missing");
Reset(); source.NgaySinh = new(1990,1,1); source.SoCCCD = "001234567890"; source.NgayCap = new(2021,2,3); source.NoiCap = "NC002";
var identity = Input(); result = await service.CreateFromRecruitmentAsync(identity);
Check(result.IsResults && identity.ThongTinNhanVien.CCCD == source.SoCCCD && identity.ThongTinNhanVien.NgayCap == source.NgayCap && identity.ThongTinNhanVien.NoiCap == source.NoiCap, "map identity from locked recruitment source");
Reset(); source.SoCCCD = " "; source.NoiCap = " "; source.NgayCap = null;
var blankIdentity = Input(); result = await service.CreateFromRecruitmentAsync(blankIdentity);
Check(result.IsResults && blankIdentity.ThongTinNhanVien.CCCD == "012345678901" && blankIdentity.ThongTinNhanVien.NoiCap == "NC001", "blank legacy identity uses completed employee form");
var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization(); services.AddSingleton<INhanVienServices>(service);
services.AddGraphQLServer().AddQueryType<HrmsApi.Controllers.RootQueries>().AddMutationType<HrmsApi.Controllers.RootMutations>().AddTypeExtension<HrmsApi.Controllers.NhanVien.NhanVienQueries>().AddTypeExtension<HrmsApi.Controllers.BoPhan.BoPhanQueries>().AddTypeExtension<HrmsApi.Controllers.ChucVu.ChucVuQueries>().AddTypeExtension<HrmsApi.Controllers.NhanVien.NhanVienMutation>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
Check(executor.Schema.ToString().Contains("taoNhanVienTuTuyenDung("), "new mutation in GraphQL schema");
Check(executor.Schema.ToString().Contains("danhSachNhanVienQuanHe(maNhanVien:"), "relationship query in GraphQL schema");
Check(executor.Schema.ToString().Contains("quaTrinhDaoTao:"), "employee input supports training list");
// Department filtering is optional and composes with keyword search.
object?[]? listArguments = null;
((Stub)(object)data).Handler = (name, values) => {
    listArguments = values;
    return Task.FromResult(new List<NhanVienDto>());
};
Check((await service.GetListAsync("  An  ", " 01 ")).IsResults && (string?)listArguments![0] == "An" && (string?)listArguments[1] == "01", "employee department and keyword are normalized");
Check((await service.GetListAsync(null)).IsResults && listArguments![1] == null, "legacy unfiltered employee list remains supported");
Check((await service.GetListAsync(null, "  ")).IsResults && listArguments![1] == null, "blank department means all employees");
listArguments = null;
Check(!(await service.GetListAsync(null, "ABC")).IsResults && listArguments == null, "reject oversized department before SQL");
Check(!(await service.GetListAsync(null, "A B")).IsResults && listArguments == null, "reject invalid department before SQL");
var database = DispatchProxy.Create<IDbHelper, Stub>();
((Stub)(object)database).Handler = (name, values) => {
    var sql = values.OfType<string>().First();
    var parameters = values.OfType<SqlParameter[]>().Single();
    Check(sql.Contains("CVC.MaBoPhan = @MaBoPhan") && sql.Contains("NVCV.IsActive = 1"), "SQL filters the active employee job department");
    Check(parameters.Any(p => p.ParameterName == "@MaBoPhan" && p.SqlDbType == System.Data.SqlDbType.Char && p.Size == 2 && (string)p.Value == "01"), "department uses typed SQL parameter");
    return Task.FromResult(new List<NhanVienDto>());
};
await new NhanVienData(database).GetListAsync("An", "01");
var schemaText = executor.Schema.ToString();
Check(schemaText.Contains("maBoPhan: String") && schemaText.Contains("danhSachNhanVien("), "GraphQL exposes optional department filter");
if (args.Length > 0 && !args[0].StartsWith("--")) await File.WriteAllTextAsync(args[0], schemaText);
if (args.Contains("--live")) {
    var config = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory())
        .AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json", optional: true).AddEnvironmentVariables().Build();
    var live = new NhanVienData(new DbHelper(config));
    var all = await live.GetListAsync(null);
    Check(all.Select(x => x.MaNhanVien).Distinct().Count() == all.Count, "live employee list has no duplicate employee");
    var departmentCodes = all.Select(x => x.MaBoPhan?.Trim()).Where(x => !string.IsNullOrEmpty(x)).Distinct().ToArray();
    foreach (var code in departmentCodes) {
        var filtered = await live.GetListAsync(null, code);
        Check(filtered.All(x => x.MaBoPhan?.Trim() == code) && filtered.Count == all.Count(x => x.MaBoPhan?.Trim() == code), "live department filter matches current employee jobs");
        if (filtered.Count > 0) {
            var found = await live.GetListAsync(filtered[0].MaNhanVien.Trim(), code);
            Check(found.Any(x => x.MaNhanVien == filtered[0].MaNhanVien) && found.All(x => x.MaBoPhan?.Trim() == code), "live keyword and department filters compose");
        }
    }
}
Console.WriteLine("Recruitment employee checks passed.");
public class Stub : DispatchProxy {
    public Func<string, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args!);
}
public class FakeUow : IUnitOfWorks {
    public SqlConnection? Connection => null;
    public SqlTransaction? Transaction => null;
    public int Begins, Commits, Rollbacks;
    public Task BeginTransactionAsync() { Begins++; return Task.CompletedTask; }
    public Task CommitAsync() { Commits++; return Task.CompletedTask; }
    public Task RollbackAsync() { Rollbacks++; return Task.CompletedTask; }
}
