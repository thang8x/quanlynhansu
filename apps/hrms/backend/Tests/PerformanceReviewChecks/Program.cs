using System.Data;
using System.Diagnostics;
using System.IO.Compression;
using System.Text.Json;
using System.Xml.Linq;
using HrmsApi.Common;
using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using HrmsApi.Services.DiMuonVeSom;
using PerformanceReview.Baselines;
using Mapper = HrmsApi.Repositories.DataReaderExtensions;

if (args.Contains("--sql")) { await ReviewSqlChecks.Run(); return; }

int passed = 0;
void Check(bool ok, string label) { if (!ok) throw new Exception(label); Interlocked.Increment(ref passed); Console.WriteLine("PASS " + label); }
var measurements = new List<object>();
void Measure(string name, string implementation, Action action, int iterations)
{
    action();
    GC.Collect(); GC.WaitForPendingFinalizers(); GC.Collect();
    long before = GC.GetAllocatedBytesForCurrentThread();
    var watch = Stopwatch.StartNew();
    for (int i = 0; i < iterations; i++) action();
    watch.Stop();
    measurements.Add(new { Name = name, Implementation = implementation, Iterations = iterations,
        Milliseconds = Math.Round(watch.Elapsed.TotalMilliseconds, 2), AllocatedBytes = GC.GetAllocatedBytesForCurrentThread() - before });
}
const string resource = "HrmsApi.Sql.XepCa.XepCa_LeaveSchedules.sql";
string UncachedSql()
{
    using var stream = typeof(LoadQuery).Assembly.GetManifestResourceStream(resource)!;
    using var reader = new StreamReader(stream);
    return reader.ReadToEnd();
}
string expectedSql = UncachedSql();
Check(LoadQuery.SqlLoadQuery(resource) == expectedSql, "SQL cache returns exact resource text");
Check(ReferenceEquals(LoadQuery.SqlLoadQuery(resource), LoadQuery.SqlLoadQuery(resource)), "SQL cache reuses immutable string");
await Task.WhenAll(Enumerable.Range(0, 32).Select(_ => Task.Run(() => Check(LoadQuery.SqlLoadQuery(resource) == expectedSql, "concurrent SQL lookup"))));
try { LoadQuery.SqlLoadQuery("Missing.resource.sql"); throw new Exception("Expected missing resource"); }
catch (FileNotFoundException) { Check(true, "missing SQL resource still fails"); }
Measure("SQL resource load", "before", () => _ = UncachedSql(), 10_000);
Measure("SQL resource load", "after", () => _ = LoadQuery.SqlLoadQuery(resource), 10_000);

var table = new DataTable();
table.Columns.Add("NAME", typeof(string)); table.Columns.Add("Quantity", typeof(short)); table.Columns.Add("Amount", typeof(decimal));
table.Columns.Add("When", typeof(DateTime)); table.Columns.Add("Enabled", typeof(bool)); table.Columns.Add("Missing", typeof(string));
for (int i = 0; i < 20_000; i++) table.Rows.Add("Nguyễn", (short)12, .5m, new DateTime(2026, 11, 2), true, DBNull.Value);
List<MapperRow> BeforeMap() { using var reader = table.CreateDataReader(); return DataReaderExtensionsBaseline.MapToList<MapperRow>(reader); }
List<MapperRow> AfterMap() { using var reader = table.CreateDataReader(); return Mapper.MapToList<MapperRow>(reader); }
var expected = BeforeMap(); var mapped = AfterMap();
Check(JsonSerializer.Serialize(expected) == JsonSerializer.Serialize(mapped), "compiled mapper matches baseline for case-insensitive columns, conversions and NULL");
using (var reader = table.CreateDataReader())
    Check((await Mapper.MapToListAsync<MapperRow>(reader)).Count == table.Rows.Count, "async mapper preserves all rows");
using (var reader = table.CreateDataReader())
    Check((await Mapper.MapToSingleAsync<MapperRow>(reader))!.Amount == .5m, "single-row mapper preserves nullable value types");
var reordered = table.Copy(); reordered.Columns["NAME"]!.SetOrdinal(5);
using (var reader = reordered.CreateDataReader())
    Check(Mapper.MapToSingle<MapperRow>(reader)!.Name == "Nguyễn", "mapper rebinds column ordinals for each schema");
using (var canceled = new CancellationTokenSource())
{
    canceled.Cancel(); using var reader = table.CreateDataReader();
    try { await Mapper.MapToListAsync<MapperRow>(reader, canceled.Token); throw new Exception("Expected cancellation"); }
    catch (OperationCanceledException) { Check(true, "async mapping respects cancellation"); }
}
Measure("Map 20k rows", "before", () => _ = BeforeMap(), 3);
Measure("Map 20k rows", "after", () => _ = AfterMap(), 3);

var employees = Enumerable.Range(1, 400).Select(i => new AdministrativeEmployeeRow { JobId = i, MaNhanVien = i.ToString("D6"),
    MaBoPhan = i % 2 == 0 ? "01" : "02", MaChucVu = "CV01", TrangThaiNhanVien = "1" }).ToList();
var shifts = new List<CaLamViecDto> { new() { MaCa = "AD001", LoaiHinhLamViec = "1", KyHieuCa = "D", IsActive = true,
    GioBatDau = TimeSpan.FromHours(8), GioKetThuc = TimeSpan.FromHours(17) },
    new() { MaCa = "AD002", MaBoPhan = "02", LoaiHinhLamViec = "1", KyHieuCa = "D", IsActive = true,
    GioBatDau = TimeSpan.FromHours(22), GioKetThuc = TimeSpan.FromHours(6), QuaNgay = true } };
var holidays = new List<AdministrativeHolidayRow> { new() { TuNgay = new(2026, 11, 3), DenNgay = new(2026, 11, 4) } };
var existing = employees.SelectMany(e => Enumerable.Range(1, 15).Select(day => new PhanCongCaDto { MaNhanVien = e.MaNhanVien,
    NgayLamViec = new(2026, 11, day), TrangThai = day % 3 == 0 ? "5" : "2", ThoiGianBatDau = new DateTime(2026, 11, day).AddHours(22),
    ThoiGianKetThuc = new DateTime(2026, 11, day).AddDays(1).AddHours(9) })).ToList();
List<AdministrativeCandidate> BeforePlan() => AdministrativeMonthPlannerBaseline.Plan(11, 2026, new(2026, 11, 2), "1", employees, shifts, holidays, existing);
List<AdministrativeCandidate> AfterPlan() => AdministrativeMonthPlanner.Plan(11, 2026, new(2026, 11, 2), "1", employees, shifts, holidays, existing);
Check(JsonSerializer.Serialize(BeforePlan()) == JsonSerializer.Serialize(AfterPlan()), "indexed administrative planner preserves all schedules, messages, order and shift choice");
Measure("Plan 400 employees / 6k schedules", "before", () => _ = BeforePlan(), 3);
Measure("Plan 400 employees / 6k schedules", "after", () => _ = AfterPlan(), 3);

var rows = Enumerable.Range(1, 10_000).Select(i => new DiMuonVeSomDto { Thang = 11, Nam = 2026, MaNhanVien = i.ToString("D6"),
    HoVaTen = i % 2 == 0 ? "=HYPERLINK(\"test\")" : "Nguyễn Thị Ánh Tuyết", MaBoPhan = "01", TenBoPhan = "Chăm sóc khách hàng",
    GioiTinh = "Nữ", NgaySinh = new(1995, 2, 3), MaCa = "M6", TenCa = "Ca sáng", GioBatDau = "06:00:00", GioKetThuc = "12:00:00",
    NgayChamCong = new(2026, 11, 2), GioVao = "06:05:00", GioRa = "11:55:00", DiTre = 5, VeSom = 5, TinhCaDem = false, TinhTrang = "IN_LATE" }).ToList();
var filter = new DiMuonVeSomFilter { Thang = 11, Nam = 2026 };
var prepared = new DateTime(2026, 11, 2, 10, 0, 0);
void SameWorkbook(byte[] left, byte[] right)
{
    using var before = new ZipArchive(new MemoryStream(left)); using var after = new ZipArchive(new MemoryStream(right));
    Check(before.Entries.Select(e => e.FullName).Order().SequenceEqual(after.Entries.Select(e => e.FullName).Order()), "streamed XLSX preserves package parts");
    foreach (var entry in before.Entries)
    {
        using var a = entry.Open(); using var b = after.GetEntry(entry.FullName)!.Open();
        Check(XNode.DeepEquals(XDocument.Load(a), XDocument.Load(b)), "streamed XLSX preserves XML: " + entry.FullName);
    }
}
SameWorkbook(DiMuonVeSomExcelWriterBaseline.Create(filter, rows.Take(20).ToList(), prepared), DiMuonVeSomExcelWriter.Create(filter, rows.Take(20).ToList(), prepared));
SameWorkbook(DiMuonVeSomExcelWriterBaseline.Create(filter, [], prepared), DiMuonVeSomExcelWriter.Create(filter, [], prepared));
Measure("XLSX 10k rows / 200k cells", "before", () => _ = DiMuonVeSomExcelWriterBaseline.Create(filter, rows, prepared), 1);
Measure("XLSX 10k rows / 200k cells", "after", () => _ = DiMuonVeSomExcelWriter.Create(filter, rows, prepared), 1);
Directory.CreateDirectory("bin/ProjectReviewVerify");
await File.WriteAllTextAsync("bin/ProjectReviewVerify/benchmarks.json", JsonSerializer.Serialize(measurements, new JsonSerializerOptions { WriteIndented = true }));
Console.WriteLine(JsonSerializer.Serialize(measurements));
Console.WriteLine($"ALL {passed} PERFORMANCE REVIEW CHECKS PASSED");

public sealed class MapperRow
{
    public string Name { get; set; } = "";
    public int Quantity { get; set; }
    public decimal? Amount { get; set; }
    public DateTime? When { get; set; }
    public bool Enabled { get; set; }
    public string? Missing { get; set; }
    public string DefaultValue { get; set; } = "preserved";
    public string Display => Name + Quantity;
}
