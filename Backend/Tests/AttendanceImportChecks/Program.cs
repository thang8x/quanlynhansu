using System.Diagnostics;
using System.Globalization;
using System.Text;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using Microsoft.Extensions.Options;

const string header = "MaThietBi\tMaNguoiDungMay\tMaNhanVien\tThoiGianQuet\tLoaiSuKien";
var parser = new AttendanceDatParser(Options.Create(new AttendanceImportV2Options()));
void Check(bool condition, string description) { if (!condition) throw new Exception(description); Console.WriteLine("PASS " + description); }
async Task<List<AttendanceDatRow>> Parse(string text)
{
    using var stream = new MemoryStream(Encoding.UTF8.GetBytes(text));
    var rows = new List<AttendanceDatRow>();
    await foreach(var row in parser.ReadAsync(stream, default)) rows.Add(row);
    return rows;
}
var sample = header + "\r\n1\t000057\t000064\t2026-10-01 05:48:00\tI\r\n";
var parsed = await Parse("\uFEFF" + sample);
Check(parsed.Count == 1 && parsed[0].LineNumber == 2 && parsed[0].UserId == "000057" && parsed[0].ExpectedEmployee == "000064", "BOM/header skipped; physical line numbers and leading zeros preserved");
Check(parsed[0].PunchTime == new DateTime(2026,10,1,5,48,0) && parsed[0].PunchTime?.Kind == DateTimeKind.Unspecified, "device time remains local, exact to seconds");
var errors = await Parse(sample + "broken\n1\t000057\t000064\t2026-10-01 05:49:00\tO\n" + new string('x',100000) + "\n");
Check(errors.Count == 4 && errors[1].ErrorMessage != null && errors[2].ErrorMessage == null && errors[3].ErrorMessage != null && errors[3].Raw?.Length == 2000, "bad and oversized lines remain bounded and do not discard valid lines");
foreach(var text in new[]{"", "wrong\n", header + "\n1\t57\t64\t2026-10-01T05:48:00Z\tI\n"})
{
    try { var rows = await Parse(text); Check(rows.All(r=>r.ErrorMessage!=null), "unsupported timestamp is a row error"); }
    catch(AttendanceImportException) { Console.WriteLine("PASS invalid file/header rejected"); }
}
using(var bad = new MemoryStream(new byte[]{0xff,0xff,0x00}))
{
    try { await parser.ValidateUploadAsync(bad, default); throw new Exception("Binary input accepted"); }
    catch(AttendanceImportException) { Console.WriteLine("PASS invalid encoding/binary upload rejected"); }
}
var badValues = await Parse(header + "\n1\t000057\t000064\t2026-02-30 01:00:00\tI\n0\t000057\t000064\t2026-10-01 01:00:00\tI\n1\t000057\t000064\t2026-10-01 01:00:00\tX");
Check(badValues.Count==3 && badValues.All(r=>r.ErrorMessage!=null), "invalid date, device and event rejected individually");

if (!args.Contains("--sql-only") && !args.Contains("--benchmark") && !args.Contains("--sql-benchmark"))
{
    try { await StorageChecks.Run(); await ApiChecks.Run(); }
    catch (Exception error) { Console.Error.WriteLine(error); Environment.ExitCode=1; return; }
}
if(args.Contains("--sql") || args.Contains("--sql-only") || args.Contains("--sql-benchmark"))
{
    try
    {
        int rowsIndex=Array.IndexOf(args,"--sql-benchmark");
        int batchIndex=Array.IndexOf(args,"--batch-size");
        int sqlRows=rowsIndex>=0 ? int.Parse(args[rowsIndex+1],CultureInfo.InvariantCulture) : 0;
        int batchSize=batchIndex>=0 ? int.Parse(args[batchIndex+1],CultureInfo.InvariantCulture) : 10000;
        if(sqlRows<0 || sqlRows>1000000 || batchSize<1 || batchSize>20000)throw new ArgumentOutOfRangeException(nameof(args));
        await SqlChecks.Run(sqlRows,batchSize);
    }
    catch (Exception error) { Console.Error.WriteLine(error); Environment.ExitCode=1; return; }
}
if(args.Contains("--benchmark"))
{
    int count = int.TryParse(args.LastOrDefault(), out var supplied) ? supplied : 1000000;
    var path = System.IO.Path.Combine(System.IO.Path.GetTempPath(), "attendance-benchmark-"+Guid.NewGuid().ToString("N")+".dat");
    try
    {
        await using(var writer = new StreamWriter(path, false, new UTF8Encoding(false)))
        {
            await writer.WriteLineAsync(header);
            for(int i=0;i<count;i++) await writer.WriteLineAsync($"1\t000057\t000064\t{new DateTime(2026,10,1).AddSeconds(i).ToString("yyyy-MM-dd HH:mm:ss",CultureInfo.InvariantCulture)}\tI");
        }
        GC.Collect(); long before=GC.GetTotalAllocatedBytes(true); var timer=Stopwatch.StartNew(); long seen=0;
        await using var stream=File.OpenRead(path);
        await foreach(var row in parser.ReadAsync(stream,default)) { if(row.ErrorMessage!=null) throw new Exception("Benchmark row invalid"); seen++; }
        timer.Stop();
        Check(seen==count,"benchmark streamed all rows");
        Console.WriteLine($"BENCHMARK rows={seen} seconds={timer.Elapsed.TotalSeconds:F3} rowsPerSecond={seen/timer.Elapsed.TotalSeconds:F0} allocatedBytes={GC.GetTotalAllocatedBytes(true)-before} peakWorkingSetBytes={Process.GetCurrentProcess().PeakWorkingSet64}");
    }
    finally { File.Delete(path); }
}
