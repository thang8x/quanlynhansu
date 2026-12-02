using System.Data;
using System.Text.Json;
using HrmsApi.Common;
using Microsoft.Data.SqlClient;

public static class AttendanceSqlChecks
{
    // Uses only connection-local temp tables. Never writes application tables.
    public static async Task Run()
    {
        await using var connection=new SqlConnection("Server=(localdb)\\MSSQLLocalDB;Database=master;Integrated Security=true;Encrypt=false;Connect Timeout=5");
        await connection.OpenAsync();
        async Task Execute(string sql,SqlTransaction? tx=null)
        {
            await using var command=new SqlCommand(sql,connection,tx);
            await command.ExecuteNonQueryAsync();
        }
        void Check(bool ok,string name)
        {
            if(!ok)throw new Exception(name);
            Console.WriteLine("PASS SQL "+name);
        }
        await Execute("""
            CREATE TABLE #Raw (
                Id bigint IDENTITY PRIMARY KEY,ThoiGianQuet datetime2(0),MaThietBi int,
                MaNguoiDungMay varchar(6),MaNhanVien varchar(6),Nguon char(1),LoaiSuKien char(1),
                MaSuKienNguon varchar(5),MaYeuCauBoSung varchar(20),LyDo nvarchar(100),
                CreatedBy nvarchar(50),CreatedAt datetime2,DotDongBoId bigint,
                CHECK (MaNguoiDungMay<>'FAIL00'));
            CREATE TABLE #Mapping (
                MaThietBi int,MaNguoiDungMay varchar(6),MaNhanVien varchar(20),TuNgay date,DenNgay date);
            INSERT #Mapping VALUES
                (1,'000012','000001','20261001','20261001'),
                (1,'000012','000001','20261001','20261001'),
                (1,'AMB001','000001','20261001',NULL),
                (1,'AMB001','000002','20261001',NULL),
                (1,'EXP001','000001','20260901','20260930'),
                (1,'BAD001','TOOLONG','20261001',NULL),
                (1,'BLK001','','20261001',NULL);
            """);
        var script=LoadQuery.SqlLoadQuery("HrmsApi.Sql.DongBoChamCong.Attendance_V1InsertRows.sql")
            .Replace("dbo.DuLieuChamCongGoc","#Raw").Replace("dbo.NhanVienMaChamCong","#Mapping");
        object Row(int line,string user="000012",int second=0)=>new {
            RowNumber=line,DeviceId=1,DeviceUserId=user,Timestamp=new DateTime(2026,10,1).AddSeconds(second),
            EventCode="I",DeduplicationKey=$"{user}_{second}"};
        async Task<(int Added,int Duplicate,int Unmapped)> Insert(object[] rows,SqlTransaction tx)
        {
            await using var command=new SqlCommand(script,connection,tx);
            command.Parameters.Add("@Rows",SqlDbType.NVarChar,-1).Value=JsonSerializer.Serialize(rows);
            command.Parameters.Add("@Actor",SqlDbType.NVarChar,50).Value="sql-check";
            command.Parameters.Add("@Now",SqlDbType.DateTime2).Value=new DateTime(2026,10,21);
            command.Parameters.Add("@Source",SqlDbType.Char,1).Value="A";
            command.Parameters.Add("@SourceEvent",SqlDbType.VarChar,5).Value="EV001";
            await using var reader=await command.ExecuteReaderAsync();
            if(!await reader.ReadAsync())throw new Exception("Missing SQL counts");
            return (reader.GetInt32(0),reader.GetInt32(1),reader.GetInt32(2));
        }
        var rows=Enumerable.Range(0,3000).Select(i=>Row(i+1,second:i%1500)).ToArray();
        await using(var tx=(SqlTransaction)await connection.BeginTransactionAsync())
        {
            var counts=await Insert(rows,tx);
            Check(counts==(1500,1500,0),"3000 rows deduplicate to 1500 mapped punches, including inclusive date boundaries");
            await tx.CommitAsync();
        }
        await using(var tx=(SqlTransaction)await connection.BeginTransactionAsync())
        {
            Check(await Insert(rows,tx)==(0,3000,0),"reimport counts all existing punches without backfill");
            await tx.CommitAsync();
        }
        await using(var tx=(SqlTransaction)await connection.BeginTransactionAsync())
        {
            var missing=new[]{Row(1,"AMB001"),Row(2,"EXP001"),Row(3,"BAD001"),Row(4,"BLK001"),Row(5,"NON001")};
            Check(await Insert(missing,tx)==(5,0,5),"ambiguous, expired, invalid and absent mappings retain unmapped punches");
            await tx.CommitAsync();
        }
        await using(var tx=(SqlTransaction)await connection.BeginTransactionAsync())
        {
            try
            {
                await Insert([Row(1,"GOOD01"),Row(2,"FAIL00")],tx);
                throw new Exception("Constraint violation was accepted");
            }
            catch(SqlException)
            {
                await tx.RollbackAsync();
            }
        }
        await using var verify=new SqlCommand("""
            SELECT COUNT(*) FROM #Raw WHERE MaNguoiDungMay IN ('GOOD01','FAIL00');
            SELECT COUNT(*) FROM #Raw WHERE Nguon<>'A' OR MaSuKienNguon<>'EV001'
                OR CreatedBy<>'sql-check' OR DotDongBoId IS NOT NULL;
            """,connection);
        await using var checkReader=await verify.ExecuteReaderAsync();
        await checkReader.ReadAsync();Check(checkReader.GetInt32(0)==0,"failed statement rolls back the entire batch");
        await checkReader.NextResultAsync();await checkReader.ReadAsync();
        Check(checkReader.GetInt32(0)==0,"raw source defaults and actor are preserved");
    }
}
