using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Repositories;
using HrmsApi.Repositories.DiMuonVeSom;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

public static class ReportSqlChecks
{
    public static async Task Run()
    {
        int passed = 0;
        void Check(bool ok, string text) { if (!ok) throw new Exception(text); passed++; Console.WriteLine("PASS SQL " + text); }
        var configuration = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory()).AddJsonFile("appsettings.json")
            .AddJsonFile("appsettings.Development.json", optional: true)
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Database:ConnectionTimeoutSeconds"] = "8" }).Build();
        var helper = new DbHelper(configuration);
        var data = new DiMuonVeSomData(helper, configuration);
        var filter = new DiMuonVeSomFilter { Thang = 10, Nam = 2026 };
        var first = await data.GetPageAsync(filter, 1, 5, default);
        await using var connection = await helper.CreateConnectionAsync();
        await using var command = new SqlCommand("SELECT COUNT_BIG(*) FROM dbo.VwDiMuonVeSom WHERE NgayChamCong >= '20261001' AND NgayChamCong < '20261101';", connection);
        long expected = (long)(await command.ExecuteScalarAsync())!;
        Check(first.TotalRecords == expected && first.Items.Count == Math.Min(5L, expected), "page total agrees with source view");
        Check(first.Items.All(r => r.Thang == 10 && r.Nam == 2026 && r.NgayChamCong!.Value.Month == 10), "month filter applies to full calendar range");
        var emptyPage = await data.GetPageAsync(filter, int.MaxValue, 5, default);
        Check(emptyPage.Items.Count == 0 && emptyPage.TotalRecords == expected, "empty later page retains total records");
        var export = await data.GetExportRowsAsync(filter, 100_001, default);
        Check(export.Count == Math.Min(expected, 100_001L), "export returns all filtered rows independently of UI pagination");
        if (first.Items.Count > 0)
        {
            string department = first.Items[0].MaBoPhan;
            var scoped = await data.GetPageAsync(new() { Thang = 10, Nam = 2026, MaBoPhan = department }, 1, 5, default);
            Check(scoped.Items.All(r => r.MaBoPhan == department), "department filter stays in SQL");
            var name = first.Items[0].HoVaTen;
            var named = await data.GetExportRowsAsync(new() { Thang = 10, Nam = 2026, Ten = name }, 100_001, default);
            Check(named.Count > 0 && named.All(r => string.Equals(r.HoVaTen, name, StringComparison.OrdinalIgnoreCase)), "Vietnamese full-name search works");
        }
        foreach (var text in new[] { "%", "_", "[", "~", "' OR 1=1 --" })
        {
            var literal = await data.GetPageAsync(new() { Thang = 10, Nam = 2026, Ten = text }, 1, 5, default);
            Check(literal.Items.All(r => r.HoVaTen.Contains(text, StringComparison.OrdinalIgnoreCase)), "LIKE metacharacters and quotes remain literal: " + text);
        }
        Console.WriteLine($"ALL {passed} DI MUON VE SOM SQL CHECKS PASSED (read-only view)");
    }
}
