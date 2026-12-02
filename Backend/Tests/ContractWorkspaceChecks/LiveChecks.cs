using System.Data;
using System.Text;
using System.Text.Json;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.HopDongLaoDong;
using Microsoft.Extensions.Configuration;

public static class LiveChecks
{
    public static async Task Run(Action<bool,string> check)
    {
        // Use the same configuration and database helper as the Development API. Never print secrets.
        var config = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory())
            .AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json", optional:true)
            .AddEnvironmentVariables().Build();
        var db = new DbHelper(config);
        await using var connection = await db.CreateConnectionAsync();
        await using (var schema = connection.CreateCommand()) {
            schema.CommandText = """
SELECT T.name AS TableName, C.name AS ColumnName, TYPE_NAME(C.user_type_id) AS DataType
FROM sys.tables T JOIN sys.columns C ON C.object_id=T.object_id
WHERE T.schema_id=SCHEMA_ID('dbo') AND T.name IN ('HopDongLaoDong','NhanVien')
ORDER BY T.name,C.column_id;
""";
            await using var reader = await schema.ExecuteReaderAsync();
            var columns = new Dictionary<string,HashSet<string>>();
            while (await reader.ReadAsync()) {
                var table=reader.GetString(0); if (!columns.ContainsKey(table)) columns[table]=[];
                columns[table].Add(reader.GetString(1));
            }
            check(columns.TryGetValue("HopDongLaoDong",out var contracts) && new[]{"Id","MaNhanVien","TrangThaiHopDong","NgayBatDau","NgayKetThuc","NgayKyHopDong"}.All(contracts.Contains), "live contract table columns match read API");
            check(columns.TryGetValue("NhanVien",out var employees) && new[]{"MaNhanVien","Ho","TenDem","Ten"}.All(employees.Contains), "live employee table columns match join");
        }
        await using (var distribution = connection.CreateCommand()) {
            distribution.CommandText = "SELECT RTRIM(TrangThaiHopDong), COUNT(*) FROM dbo.HopDongLaoDong GROUP BY TrangThaiHopDong ORDER BY TrangThaiHopDong";
            await using var reader = await distribution.ExecuteReaderAsync();
            while (await reader.ReadAsync()) Console.WriteLine($"LIVE status: {reader.GetString(0)}={reader.GetInt32(1)}");
        }
        Console.WriteLine($"LIVE database: {connection.Database}");
        var repository = new HopDongLaoDongData(db);
        var statistics = await repository.GetStatisticsAsync();
        var independent = await db.ExecuteSingleAsync<HopDongStatistics>("""
DECLARE @Today date=CONVERT(date,GETDATE());
SELECT COUNT(*) AS TongHopDong, COUNT(DISTINCT MaNhanVien) AS TongNhanVien,
COALESCE(SUM(CASE WHEN TrangThaiHopDong='ACTIVE' AND NgayBatDau<=@Today AND (NgayKetThuc IS NULL OR NgayKetThuc>=@Today) THEN 1 ELSE 0 END),0) AS DangHieuLuc,
COALESCE(SUM(CASE WHEN TrangThaiHopDong='ACTIVE' AND NgayBatDau<=@Today AND NgayKetThuc BETWEEN @Today AND DATEADD(DAY,30,@Today) THEN 1 ELSE 0 END),0) AS SapHetHan
FROM dbo.HopDongLaoDong;
""");
        check(independent != null && statistics.TongHopDong==independent.TongHopDong && statistics.TongNhanVien==independent.TongNhanVien && statistics.DangHieuLuc==independent.DangHieuLuc && statistics.SapHetHan==independent.SapHetHan,"live statistics equal independent SQL aggregates");
        check(statistics.TheoLoaiHopDong.Sum(x=>x.SoLuong)==statistics.TongHopDong && statistics.TheoBoPhan.Sum(x=>x.SoLuong)==statistics.TongHopDong,"live chart distributions match total contract count");
        var expiring=await repository.GetListAsync(new() { PageIndex=1,PageSize=5,ChiSapHetHan=true });
        check(expiring.TotalRecords==statistics.SapHetHan && expiring.Items.Count<=5,"live paged expiry queue matches KPI");
        var pending=await repository.GetListAsync(new() { PageIndex=1,PageSize=5,TrangThaiHopDong="PENDING" });
        check(pending.TotalRecords==statistics.ChoKy && pending.Items.Count<=5,"live paged pending queue matches KPI");
        Console.WriteLine($"LIVE totals: employees={statistics.TongNhanVien}, contracts={statistics.TongHopDong}, active={statistics.DangHieuLuc}, expiring={statistics.SapHetHan}");
        var page = await repository.GetEmployeeListAsync(new() { PageIndex=1, PageSize=10 });
        check(page.TotalRecords==statistics.TongNhanVien && page.Items.Count<=10 && page.Items.Select(x=>x.MaNhanVien).Distinct().Count()==page.Items.Count,"live employee page counts and deduplication");
        foreach (var row in page.Items) {
            var count=await db.ExecuteScalarAsync<int>("SELECT COUNT(*) FROM dbo.HopDongLaoDong WHERE MaNhanVien=@MaNhanVien",parameters:[new("@MaNhanVien",SqlDbType.Char,6){Value=row.MaNhanVien}]);
            check(row.SoLuongHopDong==count,"live employee contract count equals source table");
        }
        var filtered = await repository.GetEmployeeListAsync(new() { Keyword="__HRMS_NONEXISTENT_CONTRACT_CHECK__",PageIndex=1,PageSize=10 });
        check(filtered.TotalRecords==0 && filtered.Items.Count==0,"live keyword filter empty state");
        // Inspect only the local running server's schema; business data requires normal authentication.
        using var handler = new HttpClientHandler { ServerCertificateCustomValidationCallback=(message,certificate,chain,errors)=>message.RequestUri?.IsLoopback==true };
        using var http=new HttpClient(handler){Timeout=TimeSpan.FromSeconds(10)};
        try {
            using var response=await http.PostAsync("https://localhost:7070/graphql",new StringContent(JsonSerializer.Serialize(new{query="{ __schema { queryType { fields { name } } } }"}),Encoding.UTF8,"application/json"));
            using var json=JsonDocument.Parse(await response.Content.ReadAsStringAsync());
            if(json.RootElement.TryGetProperty("data",out var data)&&data.TryGetProperty("__schema",out var schema)) {
                var names=schema.GetProperty("queryType").GetProperty("fields").EnumerateArray().Select(x=>x.GetProperty("name").GetString()).ToHashSet();
                Console.WriteLine($"RUNNING schema: thongKeHopDong={names.Contains("thongKeHopDong")}, danhSachNhanVienHopDong={names.Contains("danhSachNhanVienHopDong")}");
            } else Console.WriteLine("RUNNING schema unavailable: introspection restricted.");
        } catch(HttpRequestException) { Console.WriteLine("RUNNING schema unavailable: local API is not listening."); }
          catch(TaskCanceledException) { Console.WriteLine("RUNNING schema unavailable: local API timed out."); }
    }
}
