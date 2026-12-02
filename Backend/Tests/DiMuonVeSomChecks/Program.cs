using HrmsApi.Repositories;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

if (args.Contains("--schema"))
{
    var config = new ConfigurationBuilder().SetBasePath(Directory.GetCurrentDirectory())
        .AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json", optional: true)
        .AddInMemoryCollection(new Dictionary<string, string?> { ["Database:ConnectionTimeoutSeconds"] = "8" }).Build();
    await using var connection = await new DbHelper(config).CreateConnectionAsync();
    await using var cmd = new SqlCommand("""
        SELECT c.name, t.name AS DataType, c.max_length, c.precision, c.scale, c.is_nullable
        FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id
        WHERE c.object_id=OBJECT_ID('dbo.VwDiMuonVeSom') ORDER BY c.column_id;
        """, connection);
    await using var reader = await cmd.ExecuteReaderAsync();
    while (await reader.ReadAsync())
        Console.WriteLine(string.Join(" | ", Enumerable.Range(0, reader.FieldCount).Select(reader.GetValue)));
    await reader.DisposeAsync();
    cmd.CommandText = "SELECT OBJECT_DEFINITION(OBJECT_ID('dbo.VwDiMuonVeSom'));";
    Console.WriteLine(await cmd.ExecuteScalarAsync());
    return;
}

if (args.Contains("--sql")) { await ReportSqlChecks.Run(); return; }
await ReportChecks.Run();
