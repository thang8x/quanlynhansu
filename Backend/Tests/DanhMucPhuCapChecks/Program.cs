using HotChocolate.Execution;
using HrmsApi.Controllers;
using HrmsApi.Controllers.DanhMucPhuCap;
using HrmsApi.Dto.DanhMucPhuCap;
using HrmsApi.Repositories;
using HrmsApi.Repositories.DanhMucPhuCap;
using HrmsApi.Services.DanhMucPhuCap;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using System.Reflection;

static void Check(bool condition, string label)
{
    if (!condition) throw new Exception(label);
    Console.WriteLine("PASS " + label);
}
var data = DispatchProxy.Create<IDanhMucPhuCapData, Stub>();
var uow = DispatchProxy.Create<IUnitOfWorks, Stub>();
int calls = 0, commits = 0;
DanhMucPhuCapInput? saved = null;
((Stub)(object)data).Handler = (name, args) =>
{
    calls++;
    return name switch
    {
        "InsertAsync" => Save((DanhMucPhuCapInput)args[0]!),
        "UpdateAsync" or "DeleteAsync" => Task.FromResult(0),
        "GetDetailAsync" => Task.FromResult<DanhMucPhuCapDto?>(null),
        "GetListAsync" => Task.FromResult(new List<DanhMucPhuCapDto>()),
        _ => throw new Exception(name)
    };
};
Task<int> Save(DanhMucPhuCapInput input) { saved = input; return Task.FromResult(1); }
((Stub)(object)uow).Handler = (name, args) =>
{
    if (name == "CommitAsync") commits++;
    return name.StartsWith("get_") ? null : Task.CompletedTask;
};
var service = new DanhMucPhuCapServices(data, uow, NullLogger<DanhMucPhuCapServices>.Instance);
DanhMucPhuCapInput Input() => new() { MaPhuCap = " PC001 ", TenPhuCap = " Ph? c?p ?n tr?a ", LoaiTinh = " A ", DonViThoiGian = 1 };
var invalid = Input(); invalid.MaPhuCap = "PC0001";
Check(!(await service.CreateAsync(invalid)).IsResults && calls == 0, "reject oversized key before database access");
invalid = Input(); invalid.LoaiTinh = "AB";
Check(!(await service.CreateAsync(invalid)).IsResults && calls == 0, "reject oversized calculation type");
invalid = Input(); invalid.TenPhuCap = new string('x', 101);
Check(!(await service.UpdateAsync(invalid)).IsResults && calls == 0, "reject oversized name");
var created = await service.CreateAsync(Input());
Check(created.IsResults && commits == 1 && saved?.MaPhuCap == "PC001" && saved.TenPhuCap == "Ph? c?p ?n tr?a" && saved.LoaiTinh == "A" && saved.DonViThoiGian == 1, "normalize and persist all fields with commit");
Check((await service.UpdateAsync(Input())).Message == "PHU_CAP_NOT_FOUND" && commits == 1, "missing update does not commit");
Check((await service.DeleteAsync("PC001")).Message == "PHU_CAP_NOT_FOUND", "missing delete");
Check((await service.GetDetailAsync("PC001")).Message == "PHU_CAP_NOT_FOUND", "missing detail");
Check((await service.GetListAsync(null)).IsResults, "empty list succeeds");
var services = new ServiceCollection();
services.AddLogging(); services.AddAuthorization();
services.AddSingleton<IDanhMucPhuCapServices>(service);
services.AddGraphQLServer().AddQueryType<RootQueries>().AddMutationType<RootMutations>()
    .AddTypeExtension<DanhMucPhuCapQueries>().AddTypeExtension<DanhMucPhuCapMutation>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
foreach (var field in new[] { "danhSachDanhMucPhuCap", "thongTinDanhMucPhuCap", "themDanhMucPhuCap", "suaDanhMucPhuCap", "xoaDanhMucPhuCap" })
    Check(schema.Contains(field), "schema exposes " + field);
Check(schema.Contains("donViThoiGian: Int!"), "time unit required in schema");
foreach (var operation in new[] { "GetList", "GetDetail", "Insert", "Update", "Delete" })
    Check(typeof(DanhMucPhuCapServices).Assembly.GetManifestResourceNames().Contains($"HrmsApi.Sql.DanhMucPhuCap.DanhMucPhuCap_{operation}.sql"), "embedded SQL " + operation);
public class Stub : DispatchProxy
{
    public Func<string, object?[], object?> Handler = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!.Name, args ?? []);
}

