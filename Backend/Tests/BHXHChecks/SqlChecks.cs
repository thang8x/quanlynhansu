using HrmsApi.Constants;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Repositories;
using HrmsApi.Repositories.BaoHiemXaHoi;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

public static class SqlChecks
{
    public static async Task Run()
    {
        var cs=Environment.GetEnvironmentVariable("HRMS_BHXH_SQL_TEST_CONNECTION")??throw new Exception("Use RunIsolatedSqlChecks.ps1.");
        var builder=new SqlConnectionStringBuilder(cs);
        if(!builder.DataSource.StartsWith(@"(localdb)\CodexHrmsBHXH_",StringComparison.OrdinalIgnoreCase)||builder.InitialCatalog!="tempdb")throw new Exception("Isolated BHXH LocalDB required.");
        var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> { ["ConnectionStrings:DefaultConnection"]=cs,["ConnectionStrings:AzureConnection"]=cs }).Build();
        var helper=new DbHelper(config);var data=new BHXHCauHinhTyLeData(helper);
        await using var connection=await helper.CreateConnectionAsync();
        async Task Exec(string sql) {await using var cmd=new SqlCommand(sql,connection);await cmd.ExecuteNonQueryAsync();}
        await using(var guard=new SqlCommand("SELECT OBJECT_ID('dbo.BHXHCauHinhTyLe');",connection))
        {if(await guard.ExecuteScalarAsync() is not DBNull)throw new Exception("Fixture object already exists.");}
        int passed=0;void Check(bool ok,string name){if(!ok)throw new Exception(name);passed++;Console.WriteLine("PASS SQL "+name);}
        try
        {
            await Exec("""
                CREATE TABLE dbo.BHXHCauHinhTyLe(
                MaCauHinh int IDENTITY PRIMARY KEY,TuNgay date NOT NULL,DenNgay date NULL,
                TyLeDNBHXH decimal(5,2) NOT NULL,TyLeDNBHYT decimal(5,2) NOT NULL,TyLeDNBHTN decimal(5,2) NOT NULL,
                TyLeNLDBHXH decimal(5,2) NOT NULL,TyLeNLDBHYT decimal(5,2) NOT NULL,TyLeNLDBHTN decimal(5,2) NOT NULL,
                GhiChu nvarchar(255),ApDung bit NOT NULL,CreatedBy nvarchar(20),CreatedAt datetime,UpdatedBy nvarchar(20),UpdatedAt datetime);
                """);
            var first=new BHXHCauHinhTyLeInput {TuNgay=new(2026,1,1),DenNgay=new(2026,6,30),TyLeDNBHXH=1.25m,TyLeDNBHYT=2.50m,TyLeDNBHTN=3.75m,TyLeNLDBHXH=4.25m,TyLeNLDBHYT=5.50m,TyLeNLDBHTN=6.75m,GhiChu="Dữ liệu thử ' kiểm tra",ApDung=true};
            var now=new DateTime(2026,11,4,10,0,0);
            var a=(await data.SaveAsync(null,first,"creator",now))!;
            Check(a.MaCauHinh>0&&a.CreatedBy=="creator"&&a.CreatedAt==now&&a.UpdatedAt is null,"identity and creation audit");
            Check(a.TyLeDNBHXH==1.25m&&a.TyLeDNBHYT==2.50m&&a.TyLeDNBHTN==3.75m&&a.TyLeNLDBHXH==4.25m&&a.TyLeNLDBHYT==5.50m&&a.TyLeNLDBHTN==6.75m&&a.GhiChu==first.GhiChu,"all six decimal values and Unicode parameters round-trip");
            var second=new BHXHCauHinhTyLeInput {TuNgay=new(2026,7,1),ApDung=false};
            var b=(await data.SaveAsync(null,second,"creator",now))!;
            Check(b.MaCauHinh>a.MaCauHinh&&b.DenNgay is null&&b.GhiChu is null,"nullable columns remain null");
            Check((await data.GetDetailAsync(a.MaCauHinh))?.DenNgay==first.DenNgay,"read detail");
            Check((await data.GetListAsync(null,null,1,1)).Items.Single().MaCauHinh==b.MaCauHinh,"deterministic date/ID ordering and page size");
            var empty=await data.GetListAsync(null,null,99,1);
            Check(empty.Items.Count==0&&empty.TotalRecords==2&&empty.TotalPages==2,"empty page retains total count");
            Check((await data.GetListAsync(true,new(2026,6,30),1,20)).TotalRecords==1,"inclusive end-date filter and active flag");
            Check((await data.GetListAsync(true,new(2026,7,1),1,20)).TotalRecords==0,"expired rows excluded");
            Check((await data.GetListAsync(false,new(2027,1,1),1,20)).Items.Single().MaCauHinh==b.MaCauHinh,"open-ended period and inactive filter");
            second.ApDung=true;second.TyLeDNBHXH=100;
            var updated=(await data.SaveAsync(b.MaCauHinh,second,"editor",now.AddDays(1)))!;
            Check(updated.CreatedBy=="creator"&&updated.CreatedAt==now&&updated.UpdatedBy=="editor"&&updated.UpdatedAt==now.AddDays(1)&&updated.TyLeDNBHXH==100,"update preserves creation audit and saves change audit");
            Check(await data.SaveAsync(99999,second,"editor",now) is null&&await data.GetDetailAsync(99999) is null,"missing ID is not upserted");
            await Exec($"CREATE TABLE dbo.BHXHFixtureReference(Id int REFERENCES dbo.BHXHCauHinhTyLe(MaCauHinh)); INSERT dbo.BHXHFixtureReference VALUES({a.MaCauHinh});");
            try {await data.DeleteAsync(a.MaCauHinh);throw new Exception("Expected FK failure");}
            catch(SqlException ex) when(ex.Number==SqlErrorNumbers.ReferenceConstraint){Check(await data.GetDetailAsync(a.MaCauHinh) is not null,"referenced configuration cannot be deleted");}
            await Exec("DROP TABLE dbo.BHXHFixtureReference;");
            Check(await data.DeleteAsync(a.MaCauHinh)==1&&await data.DeleteAsync(a.MaCauHinh)==0&&await data.GetDetailAsync(a.MaCauHinh) is null,"delete and repeated delete affected rows");
            Console.WriteLine($"ALL {passed} BHXH SQL CHECKS PASSED (isolated LocalDB)");
        }
        finally {await Exec("DROP TABLE IF EXISTS dbo.BHXHFixtureReference; DROP TABLE IF EXISTS dbo.BHXHCauHinhTyLe;");}
    }
}
