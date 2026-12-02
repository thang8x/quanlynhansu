using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Reflection;
using System.Security.Claims;
using HotChocolate.Execution;
using HrmsApi.Common;
using HrmsApi.Dto.TuyenDung;
using HrmsApi.Repositories;
using HrmsApi.Repositories.TuyenDung;
using HrmsApi.Services.TuyenDung;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

static void Check(bool condition, string name) { if (!condition) throw new Exception(name); Console.WriteLine("PASS " + name); }
TuyenDungCreateInput Valid() => new() { Ho = "Nguyen", TenDem = "Van", Ten = "An", GioiTinh = "M", MaBoPhanDuKien = "IT", MaChucVuDuKien = "DEV1", NgayTiepNhanHoSo = new(2026, 9, 1), NgayTiepNhan = new(2026, 9, 2), NgaySinh = new(1990, 1, 1), SoCCCD = "001234567890", NgayCap = new(2020,1,1), NoiCap = "03001", GhiChu = "Test" };
Check(ServiceValidation.Annotations(Valid()), "valid schema input");
var optional = Valid(); optional.NgaySinh = null; optional.NgayCap = null;
Check(ServiceValidation.Annotations(optional), "nullable birth and issue dates");
foreach (var field in new[] { "SoCCCD", "NoiCap", "GhiChu" }) {
    var input = Valid(); typeof(TuyenDungCreateInput).GetProperty(field)!.SetValue(input, new string('x', field == "GhiChu" ? 256 : field == "NoiCap" ? 6 : 14));
    Check(!ServiceValidation.Annotations(input), "reject oversized " + field);
}
var invalid = Valid(); invalid.LuongCoBan = -1;
Check(!ServiceValidation.Annotations(invalid), "reject negative salary");
invalid = Valid(); invalid.NgayTiepNhan = new(2026,8,31);
Check(!ServiceValidation.Annotations(invalid), "reject acceptance before dossier reception");
var db = DispatchProxy.Create<IDbHelper, Stub>();
string sql = ""; SqlParameter[] parameters = [];
((Stub)(object)db).Handler = (method, args) => {
    sql = (string)args[0]!; parameters = (SqlParameter[])args[2]!;
    return method.ReturnType == typeof(Task<long>) ? Task.FromResult(42L) : Task.FromResult(1);
};
var uow = new FakeUow();
var repository = new TuyenDungData(db);
await repository.InsertAsync(Valid(), "tester", uow);
Check(parameters.Single(x => x.ParameterName == "@NgayTiepNhanHoSo").Value.Equals(new DateTime(2026,9,1)) && parameters.Single(x => x.ParameterName == "@NgayTiepNhan").Value.Equals(new DateTime(2026,9,2)), "distinct date parameters");
Check(parameters.Single(x => x.ParameterName == "@NgaySinh").SqlDbType == SqlDbType.Date && parameters.Single(x => x.ParameterName == "@GhiChu").Size == 255, "birth date and note parameters");
Check(sql.Contains("@NgayTiepNhanHoSo") && sql.Contains("@NgaySinh") && sql.Contains("@GhiChu"), "insert persists new fields");
await repository.UpdateAsync(new TuyenDungUpdateInput { Id = 42 }, "tester", uow);
Check(sql.Contains("SoCCCD = @SoCCCD") && sql.Contains("NgayCap = @NgayCap") && sql.Contains("NoiCap = @NoiCap") && sql.Contains("NgayTiepNhanHoSo = @NgayTiepNhanHoSo"), "update preserves identity and separate dates");
Check(sql.Contains("TrangThai IN ('1', '2')") && !sql.Contains("HodApprovedDate ="), "locked states and phase 2 fields protected");
var table = new DataTable(); table.Columns.Add("NgaySinh", typeof(DateTime)); table.Columns.Add("NgayTiepNhan", typeof(DateTime)); table.Rows.Add(DBNull.Value, new DateTime(2026,9,2));
using (var reader = table.CreateDataReader()) {
    var dto = reader.MapToSingle<TuyenDungDto>(); Check(dto?.NgaySinh == null && dto?.NgayTiepNhan == new DateTime(2026,9,2), "reader maps nullable birth date");
}
var data = DispatchProxy.Create<ITuyenDungData, Stub>();
int writes = 0;
((Stub)(object)data).Handler = (method, args) => {
    if (method.Name == "ValidateDanhMucAsync") return Task.FromResult(0);
    if (method.Name == "InsertAsync") { writes++; var input = (TuyenDungCreateInput)args[0]!; Check(input.GhiChu == "note" && input.SoCCCD == "001234567890", "normalize input before insert"); return Task.FromResult(42L); }
    throw new Exception("Unexpected call " + method.Name);
};
var context = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.NameIdentifier, "tester")], "test")) } };
var service = new TuyenDungServices(data, uow, context, NullLogger<TuyenDungServices>.Instance);
var create = Valid(); create.GhiChu = " note "; create.SoCCCD = " 001234567890 ";
var result = await service.CreateAsync(create);
Check(result.IsResults && result.Data == 42 && uow.Commits == 1 && writes == 1, "create commits with normalized fields");
result = await service.UpdateStatusAsync(new() { Id = 42, TrangThai = TuyenDungStatus.DaTaoHoSoNhanVien });
Check(!result.IsResults && uow.Begins == 1, "reject database status 6 before transaction");
var services = new ServiceCollection(); services.AddLogging(); services.AddAuthorization(); services.AddSingleton<ITuyenDungServices>(service);
services.AddGraphQLServer().AddQueryType<HrmsApi.Controllers.RootQueries>().AddMutationType<HrmsApi.Controllers.RootMutations>()
    .AddTypeExtension<HrmsApi.Controllers.TuyenDung.TuyenDungQueries>().AddTypeExtension<HrmsApi.Controllers.TuyenDung.TuyenDungMutation>()
    .AddTypeExtension<HrmsApi.Controllers.BoPhan.BoPhanQueries>().AddTypeExtension<HrmsApi.Controllers.ChucVu.ChucVuQueries>()
    .AddTypeExtension<HrmsApi.Controllers.MasterCode.MasterCodeQueries>().AddTypeExtension<HrmsApi.Controllers.NhanVien.NhanVienMutation>().AddAuthorization();
await using var provider = services.BuildServiceProvider();
var executor = await provider.GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
var schema = executor.Schema.ToString();
Check(schema.Contains("ngayTiepNhanHoSo: DateTime") && schema.Contains("daTaoHoSoNhanVien: Boolean!"), "GraphQL exposes new fields");
Check(System.Text.RegularExpressions.Regex.IsMatch(schema, @"type TuyenDungDto\s*\{[^}]*ngaySinh: DateTime(?![!\w])"), "GraphQL birth date is nullable");
if (args.Length == 1) await File.WriteAllTextAsync(args[0], schema);
Console.WriteLine("Recruitment checks passed.");
public class Stub : DispatchProxy {
    public Func<MethodInfo, object?[], object?> Handler { get; set; } = null!;
    protected override object? Invoke(MethodInfo? method, object?[]? args) => Handler(method!, args!);
}
public class FakeUow : IUnitOfWorks {
    public SqlConnection? Connection => null; public SqlTransaction? Transaction => null;
    public int Begins, Commits, Rollbacks;
    public Task BeginTransactionAsync() { Begins++; return Task.CompletedTask; }
    public Task CommitAsync() { Commits++; return Task.CompletedTask; }
    public Task RollbackAsync() { Rollbacks++; return Task.CompletedTask; }
}
