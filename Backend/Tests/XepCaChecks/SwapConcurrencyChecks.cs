using System.Security.Claims;
using HrmsApi.Constants;
using HrmsApi.Repositories;
using HrmsApi.Repositories.XepCa;
using HrmsApi.Services.XepCa;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

public static class SwapConcurrencyChecks
{
    public static async Task Run(IDbHelper helper,SqlConnection fixture,string pcSequence,string swapSequence)
    {
        var prefix="##SwapConcurrent_"+Guid.NewGuid().ToString("N")+"_";
        var tables=new[] { "PhanCongCa","CaLamViec","NhanVienNghiPhep","NhuCauDinhBien","YeuCauDoiCa" };
        var created=new List<string>();
        async Task Exec(string sql)
        {
            await using var command=new SqlCommand(sql,fixture);
            await command.ExecuteNonQueryAsync();
        }
        try
        {
            foreach (var table in tables)
            {
                await Exec("SELECT * INTO "+prefix+table+" FROM #"+table+";");
                created.Add(table);
            }
            await Exec("DELETE "+prefix+"YeuCauDoiCa;");
            await using var first=await helper.CreateConnectionAsync();
            await using var second=await helper.CreateConnectionAsync();
            XepCaServices Service(SqlConnection connection)
            {
                var context=new HttpContextAccessor { HttpContext=new DefaultHttpContext {
                    User=new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier,"tester"),new Claim("MaNhanVien","000099") },"test")) } };
                var temp=new TempDb(helper,connection,pcSequence,swapSequence,prefix);
                var repository=new XepCaData(temp,new AdoNetExecute(temp,new ConfigurationBuilder().Build()));
                return new XepCaServices(repository,NullLogger<XepCaServices>.Instance,new TempUow(connection),context,new ConfigurationBuilder().Build());
            }
            var a=Service(first);
            var b=Service(second);
            // Both clients saw the same version before either transaction started.
            var pendingA=a.DoiCaAsync(101,202,"concurrent A",new DateTime(2026,10,1));
            var pendingB=b.DoiCaAsync(101,202,"concurrent B",new DateTime(2026,10,1));
            var outcomes=await Task.WhenAll(pendingA,pendingB);
            var successCount=0;
            var staleCount=0;
            foreach (var result in outcomes)
            {
                if (result.IsResults) successCount++;
                if (result.Message==DoiCaConstants.ConcurrentModification) staleCount++;
            }
            SwapSpecChecks.Check(successCount==1 && staleCount==1,"SQL concurrent same-version requests commit once");
            await using var count=new SqlCommand("SELECT COUNT(*) FROM "+prefix+"YeuCauDoiCa;",fixture);
            SwapSpecChecks.Check((int)(await count.ExecuteScalarAsync())! == 1,"SQL concurrent requests create one history row");
        }
        finally
        {
            foreach (var table in created)
            {
                await Exec("DROP TABLE "+prefix+table+";");
            }
        }
    }
}
