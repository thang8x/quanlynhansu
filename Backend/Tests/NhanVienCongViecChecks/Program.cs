using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.NhanVienCongViec;
using HrmsApi.Dto.NhanVienCongViec;
using HrmsApi.Repositories;
using HrmsApi.Repositories.NhanVienCongViec;
using HrmsApi.Services.NhanVienCongViec;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
static void Check(bool ok, string label) { if (!ok) throw new Exception(label); Console.WriteLine("PASS " + label); }
var data = DispatchProxy.Create<INhanVienCongViecData, Stub>();
var uow = DispatchProxy.Create<IUnitOfWorks, Stub>();
int calls = 0, commits = 0;
bool missing = false;
NhanVienCongViecInput? saved = null;
string? actor = null;
((Stub)(object)data).Handler = (name, args) =>
{
    calls++;
    if (name is "InsertAsync" or "UpdateAsync")
    {
        int offset = name == "InsertAsync" ? 0 : 1;
        saved = (NhanVienCongViecInput)args[offset]!;
        actor = (string)args[offset + 1]!;
        return Task.FromResult<NhanVienCongViecDto?>(missing ? null : new() { Id = 99 });
    }
    return name switch {
        "GetDetailAsync" => Task.FromResult<NhanVienCongViecDto?>(null),
        "GetListAsync" => Task.FromResult(new List<NhanVienCongViecDto>()),
        "DeleteAsync" => Task.FromResult(0),
        _ => throw new Exception(name)
    };
};
((Stub)(object)uow).Handler = (name, args) => {
    if (name == "CommitAsync") commits++;
    return name.StartsWith("get_") ? null : Task.CompletedTask;
};
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
ClaimsPrincipal User() => new(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "tester")], "test"));
context.HttpContext.User = User();
var service = new NhanVienCongViecServices(data, uow, context, NullLogger<NhanVienCongViecServices>.Instance);
NhanVienCongViecInput Input() => new() { MaNhanVien = " NV0001 ", MaBoPhan = " HR ", MaChucVu = " CV01 ", NgayBoNhiem = new DateTime(2026, 10, 8, 12, 0, 0), NgayKetThuc = new DateTime(2026, 10, 9), MaNhanVienQuanLy = " NV0002 " };
var invalid = Input(); invalid.MaNhanVien = "TOOLONG";
Check(!(await service.CreateAsync(invalid)).IsResults && calls == 0, "oversized code rejected before database");
invalid = Input(); invalid.NgayKetThuc = new DateTime(2026, 10, 7);
Check(!(await service.CreateAsync(invalid)).IsResults && calls == 0, "reversed dates rejected");
Check(!(await service.UpdateAsync(0, Input())).IsResults && calls == 0, "invalid identity rejected");
context.HttpContext.User = new ClaimsPrincipal();
Check((await service.CreateAsync(Input())).Message == "INVALID_CURRENT_USER" && calls == 0, "authenticated audit identity required");
context.HttpContext.User = User();
var created = await service.CreateAsync(Input());
Check(created.IsResults && created.Data?.Id == 99 && commits == 1 && actor == "tester", "create returns identity and commits with JWT audit");
Check(saved?.MaNhanVien == "NV0001" && saved.MaBoPhan == "HR" && saved.MaChucVu == "CV01" && saved.MaNhanVienQuanLy == "NV0002" && saved.NgayBoNhiem?.TimeOfDay == TimeSpan.Zero && saved.IsActive == null, "normalize codes and dates and preserve nullable active");
Check((await service.UpdateAsync(99, Input())).IsResults && commits == 2, "successful update commits");
missing = true;
Check((await service.UpdateAsync(999, Input())).Message == "NHAN_VIEN_CONG_VIEC_NOT_FOUND" && commits == 2, "missing update does not commit");
Check((await service.DeleteAsync(999)).Message == "NHAN_VIEN_CONG_VIEC_NOT_FOUND" && commits == 2, "missing delete does not commit");
Check((await service.GetDetailAsync(999)).Message == "NHAN_VIEN_CONG_VIEC_NOT_FOUND", "missing detail");
Check((await service.GetListAsync(null, null)).IsResults, "empty list succeeds");
var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization();
services.AddSingleton<INhanVienCongViecServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>().AddTypeExtension<NhanVienCongViecQueries>().AddTypeExtension<NhanVienCongViecMutation>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
foreach (var field in new[] { "danhSachNhanVienCongViec", "thongTinNhanVienCongViec", "themNhanVienCongViec", "suaNhanVienCongViec", "xoaNhanVienCongViec" }) Check(schema.Contains(field), "schema exposes " + field);
foreach (var op in new[] { "GetList", "GetDetail", "Insert", "Update", "Delete" }) Check(typeof(NhanVienCongViecServices).Assembly.GetManifestResourceNames().Contains($"HrmsApi.Sql.NhanVienCongViec.NhanVienCongViec_{op}.sql"), "embedded SQL " + op);
public class Stub : DispatchProxy {
    public Func<string, object?[], object?> Handler = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}

