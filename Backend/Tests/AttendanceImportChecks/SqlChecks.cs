using System.Text;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Infrastructure.Storage;
using HrmsApi.Repositories;
using HrmsApi.Repositories.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using HrmsApi.Workers;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

public static class SqlChecks
{
    public static async Task Run(int benchmarkRows=0, int batchSize=10000)
    {
        // This fixture creates a uniquely named LOCAL test database. Never reads app connection strings.
        const string masterString="Server=(localdb)\\MSSQLLocalDB;Database=master;Integrated Security=true;Encrypt=false;Connect Timeout=5";
        string database="AttendanceImportV2Check_"+Guid.NewGuid().ToString("N");
        string root=System.IO.Path.Combine(System.IO.Path.GetTempPath(),"attendance-import-check-"+Guid.NewGuid().ToString("N"));
        await using var master=new SqlConnection(masterString);
        await master.OpenAsync();
        async Task Master(string sql){await using var command=new SqlCommand(sql,master);await command.ExecuteNonQueryAsync();}
        await Master($"CREATE DATABASE [{database}];");
        try
        {
            var connectionString=new SqlConnectionStringBuilder(masterString){InitialCatalog=database}.ConnectionString;
            await using var setup=new SqlConnection(connectionString); await setup.OpenAsync();
            async Task Execute(string sql){await using var command=new SqlCommand(sql,setup);await command.ExecuteNonQueryAsync();}
            async Task<long> Count(string table){await using var command=new SqlCommand("SELECT COUNT_BIG(*) FROM "+table,setup);return Convert.ToInt64(await command.ExecuteScalarAsync());}
            void Check(bool ok,string name){if(!ok)throw new Exception(name);Console.WriteLine("PASS SQL "+name);}
            await Execute("""
                CREATE TABLE dbo.DuLieuChamCongGoc (
                  Id bigint IDENTITY PRIMARY KEY,ThoiGianQuet datetime2(0) NOT NULL,MaThietBi int NOT NULL,
                  MaNguoiDungMay varchar(6) NOT NULL,MaNhanVien char(6) NULL,Nguon char(1) NOT NULL CHECK(Nguon='A'),
                  LoaiSuKien char(1) NOT NULL,MaSuKienNguon char(5),MaYeuCauBoSung char(5),LyDo nvarchar(500),
                  CreatedBy nvarchar(50),CreatedAt datetime2(3),DotDongBoId bigint NULL);
                CREATE INDEX IX_Test_Raw ON dbo.DuLieuChamCongGoc(MaThietBi,MaNguoiDungMay,ThoiGianQuet,LoaiSuKien);
                CREATE TABLE dbo.NhanVienMaChamCong(MaThietBi int,MaNguoiDungMay varchar(6),MaNhanVien varchar(20),TuNgay date,DenNgay date);
                INSERT dbo.NhanVienMaChamCong VALUES(1,'000057','000064','20261001','20261031');
                """);
            await Execute(await File.ReadAllTextAsync("Tests/AttendanceImportChecks/Fixtures/ExistingImportSchema.sql"));
            async Task<string> BaseSchema()
            {
                await using var command = new SqlCommand("""
                    SELECT CONCAT(OBJECT_NAME(c.object_id),':',c.name,':',t.name,':',c.max_length,':',c.scale,':',c.is_nullable,':',c.is_identity)
                    FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id
                    WHERE c.object_id IN(OBJECT_ID('dbo.ChamCongImportJob'),OBJECT_ID('dbo.ChamCongImportStaging'))
                    ORDER BY OBJECT_NAME(c.object_id),c.column_id;
                    """,setup);
                await using var reader=await command.ExecuteReaderAsync();var columns=new List<string>();
                while(await reader.ReadAsync())columns.Add(reader.GetString(0));
                return string.Join(";",columns);
            }
            string originalSchema=await BaseSchema();
            await Execute("""
                INSERT dbo.ChamCongImportJob(TenFile,FilePath) VALUES('historical.dat','existing-storage-path');
                INSERT dbo.ChamCongImportStaging(ImportJobId,SoDong,MaNhanVien,MaMay,DuLieuGoc) VALUES(1,2,'000064','1','historical record');
                """);
            var configuration=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> {
                ["ConnectionStrings:DefaultConnection"]=connectionString,["ConnectionStrings:AzureConnection"]=connectionString
            }).Build();
            var settings=new AttendanceImportV2Options {StorageRoot=root,BatchSize=2,RawSchemaVerified=true,Source="A",SourceEvent="EV001"};
            var options=Options.Create(settings);
            var storage=new LocalImportFileStorage(options,new TestEnvironment());
            var repository=new AttendanceImportRepository(new DbHelper(configuration),options,storage);
            var parser=new AttendanceDatParser(options);
            var service=new AttendanceImportService(repository,storage,parser,options);
            var worker=new AttendanceImportWorker(null!,options,NullLogger<AttendanceImportWorker>.Instance);
            try { await repository.GetAsync(1,"owner",default);throw new Exception("Missing migration was ignored"); }
            catch(AttendanceImportException ex)when(ex.StatusCode==503 && ex.Message=="ATTENDANCE_IMPORT_SCHEMA_MIGRATION_REQUIRED")
            {Console.WriteLine("PASS SQL missing metadata migration returns explicit 503 instead of invalid column error");}
            var migration=await File.ReadAllTextAsync("Docs/AttendanceImportV2.Migration.sql");
            await Execute(migration);await Execute(migration);
            Check(originalSchema==await BaseSchema(),"migration preserves every supplied base column/type/width/nullability");
            Check(await Count("dbo.ChamCongImportJob")==1 && await Count("dbo.ChamCongImportStaging")==1,"existing job and staging rows survive repeated migration");
            Check(await repository.GetAsync(1,"owner",default)==null && await repository.TryClaimAsync(default)==null,"historical jobs without ownership metadata are not exposed or auto-queued");
            await using(var query=new SqlCommand("SELECT OBJECT_ID('dbo.ChamCongImportStagingV2');",setup))
                Check(await query.ExecuteScalarAsync() is DBNull,"migration does not create or require staging V2");
            const string header="MaThietBi\tMaNguoiDungMay\tMaNhanVien\tThoiGianQuet\tLoaiSuKien\n";
            const string row="1\t000057\t000064\t2026-10-01 05:48:00\tI\n";
            async Task<ImportJobDto> Upload(string text=header+row,string actor="owner")
            {using var stream=new MemoryStream(Encoding.UTF8.GetBytes(text));return await service.UploadAsync(stream,"sample.dat",actor,"sql-test",default);}
            async Task Work()
            {
                await using var lease=await repository.TryClaimAsync(default) ?? throw new Exception("Expected queued job");
                await worker.ProcessAsync(repository,lease,parser,storage,default);
            }
            await Execute("CREATE TRIGGER dbo.TestJobMetadataFailure ON dbo.ChamCongImportJobMetadata AFTER INSERT AS THROW 50002,'Test metadata failure',1;");
            try { await Upload();throw new Exception("Metadata failure ignored"); }
            catch(SqlException ex)when(ex.Number==50002){Console.WriteLine("PASS SQL metadata insert failure is reported");}
            Check(await Count("dbo.ChamCongImportJob")==1 && await Count("dbo.ChamCongImportJobMetadata")==0,"job and ownership metadata creation roll back together");
            await Execute("DROP TRIGGER dbo.TestJobMetadataFailure;");
            var job=await Upload(header+row+row+"broken\n1\t000057\t000064\t2026-10-01 05:49:00\tO\n1\t000058\t000065\t2026-10-01 05:49:00\tI\n1\t000057\t000099\t2026-10-01 05:50:00\tI\n");
            Check(await Count("dbo.DuLieuChamCongGoc")==0,"upload never writes raw punches");
            // Simulate restart after a committed bulk batch, including replay of the same batch.
            await using(var lease=await repository.TryClaimAsync(default) ?? throw new Exception("No claim"))
            {
                Check(await repository.TryClaimAsync(default)==null,"second worker cannot claim same job");
                var batch=new List<AttendanceDatRow>();
                await using var source=storage.OpenRead(lease.Job.StorageKey);
                await foreach(var item in parser.ReadAsync(source,default)){batch.Add(item);if(batch.Count==2)break;}
                await repository.StageAsync(lease,batch,default);
                await repository.StageAsync(lease,batch,default);
                Check(await Count("dbo.ChamCongImportStaging")==3,"bulk checkpoint replay is idempotent");
            }
            await Work();
            var info=await service.GetAsync(job.JobId,"owner",default);
            Check(info.Status=="READY" && info.TotalLines==6 && info.Valid==2 && info.DuplicateInFile==1 && info.Invalid==3,"resume, duplicate, malformed, missing/mismatched mapping counters");
            Check(await Count("dbo.DuLieuChamCongGoc")==0,"preview does not write raw punches");
            await using(var aggregate=new SqlCommand($"SELECT TrungLap FROM dbo.ChamCongImportJob WHERE Id={job.JobId};",setup))
                Check(Convert.ToInt64(await aggregate.ExecuteScalarAsync())==1,"actual TrungLap column stores total duplicate count");
            await using(var staging=new SqlCommand($"SELECT MaMay,MaNhanVien FROM dbo.ChamCongImportStaging WHERE ImportJobId={job.JobId} AND SoDong=2;",setup))
            await using(var rowReader=await staging.ExecuteReaderAsync())
            {await rowReader.ReadAsync();Check(rowReader.GetString(0)=="1" && rowReader.GetString(1)=="000064","actual MaMay and MaNhanVien columns preserve supplied values");}
            Check((await service.PreviewAsync(job.JobId,"owner",1,1,"INVALID",default)).TotalRecords==3,"server pagination and filter total");
            try{await service.GetAsync(job.JobId,"OWNER",default);throw new Exception("Scope leak");}catch(AttendanceImportException ex)when(ex.StatusCode==404){Console.WriteLine("PASS SQL case-sensitive ownership");}
            try{await service.PreviewAsync(job.JobId,"owner",0,50,"ALL",default);throw new Exception("Bad page");}catch(AttendanceImportException ex)when(ex.StatusCode==400){Console.WriteLine("PASS SQL invalid page");}
            var confirmed=await Task.WhenAll(service.ConfirmAsync(job.JobId,"owner",default),service.ConfirmAsync(job.JobId,"owner",default));
            Check(confirmed.All(x=>x.Status=="IMPORTING"),"two simultaneous confirmations are idempotent");
            try{await service.CancelAsync(job.JobId,"owner",default);throw new Exception("Cancelled import");}catch(AttendanceImportException ex)when(ex.StatusCode==409){Console.WriteLine("PASS SQL importing cannot be cancelled");}
            // Simulate a committed raw batch followed by a process restart.
            await using(var lease=await repository.TryClaimAsync(default)??throw new Exception("No import claim"))
                Check(await repository.ImportBatchAsync(lease,default)==2,"raw insert and staging checkpoint committed together");
            await Work();
            info=await service.GetAsync(job.JobId,"owner",default);
            Check(info.Status=="COMPLETED" && info.Imported==2 && info.Valid==0 && await Count("dbo.DuLieuChamCongGoc")==2,"restart after raw commit does not duplicate; distinct times retained");
            var second=await Upload(); await Work();
            Check((await service.GetAsync(second.JobId,"owner",default)).AlreadyExists==1,"re-upload detected in preview");
            await service.ConfirmAsync(second.JobId,"owner",default);await Work();
            Check(await Count("dbo.DuLieuChamCongGoc")==2,"re-import is idempotent");
            // Two READY jobs whose previews predate each other's import.
            const string race="1\t000057\t000064\t2026-10-01 06:00:00\tI\n";
            var race1=await Upload(header+race);await Work();var race2=await Upload(header+race);await Work();
            await service.ConfirmAsync(race1.JobId,"owner",default);await service.ConfirmAsync(race2.JobId,"owner",default);
            await Task.WhenAll(Work(),Work());
            Check(await Count("dbo.DuLieuChamCongGoc")==3 && (await service.GetAsync(race2.JobId,"owner",default)).Imported+(await service.GetAsync(race1.JobId,"owner",default)).Imported==1,"concurrent import jobs recheck duplicates under database lock");
            var cancelled=await Upload(); await service.CancelAsync(cancelled.JobId,"owner",default);
            Check(await repository.TryClaimAsync(default)==null,"cancelled upload is not queued");
            // Invalid source must roll back raw and staging; operator fixes constraint/config explicitly.
            settings.Source="B";
            var fail=await Upload(header+"1\t000057\t000064\t2026-10-01 07:00:00\tI\n");await Work();
            await service.ConfirmAsync(fail.JobId,"owner",default);await Work();
            var failed=await service.GetAsync(fail.JobId,"owner",default);
            Check(failed.Status=="FAILED" && failed.Imported==0 && failed.Valid==1 && await Count("dbo.DuLieuChamCongGoc")==3,"CHECK violation rolls back entire batch with safe public error");
            // Preserve the confirmed source snapshot. Review/fix schema rather than silently changing data on retry.
            await Execute("ALTER TABLE dbo.DuLieuChamCongGoc DROP CONSTRAINT "+await ConstraintName()+";");
            async Task<string> ConstraintName(){await using var cmd=new SqlCommand("SELECT QUOTENAME(name) FROM sys.check_constraints WHERE parent_object_id=OBJECT_ID('dbo.DuLieuChamCongGoc');",setup);return (string)(await cmd.ExecuteScalarAsync())!;}
            await service.RetryAsync(fail.JobId,"owner",default);await Work();
            Check((await service.GetAsync(fail.JobId,"owner",default)).Imported==1,"failed import resumes same job after operator remediation");
            // Force a crash between SqlBulkCopy and its checkpoint UPDATE.
            var interrupted=await Upload(header+row);
            long stagingBefore=await Count("dbo.ChamCongImportStaging");
            await Execute($"CREATE TRIGGER dbo.TestCheckpointFailure ON dbo.ChamCongImportJobMetadata AFTER UPDATE AS BEGIN IF EXISTS(SELECT 1 FROM inserted i JOIN deleted d ON d.ImportJobId=i.ImportJobId WHERE i.ImportJobId={interrupted.JobId} AND i.LastProcessedLine>d.LastProcessedLine) THROW 50002,'Test checkpoint interruption',1; END;");
            await Work();
            Check((await service.GetAsync(interrupted.JobId,"owner",default)).Status=="FAILED" && await Count("dbo.ChamCongImportStaging")==stagingBefore,"failure after bulk copy rolls back staging and checkpoint together");
            await Execute("DROP TRIGGER dbo.TestCheckpointFailure;");
            await service.RetryAsync(interrupted.JobId,"owner",default);await Work();
            Check((await service.GetAsync(interrupted.JobId,"owner",default)).TotalLines==1,"parse retry recovers without lost or repeated rows");
            await service.CancelAsync(interrupted.JobId,"owner",default);
            // Confirm must remain disabled until production mapping has been reviewed.
            settings.RawSchemaVerified=false;
            var gated=await Upload();await Work();
            try{await service.ConfirmAsync(gated.JobId,"owner",default);throw new Exception("Unverified raw mapping accepted");}
            catch(AttendanceImportException ex)when(ex.StatusCode==409){Console.WriteLine("PASS SQL unverified production mapping blocks confirm but permits preview");}
            await service.CancelAsync(gated.JobId,"owner",default);
            var longRaw=await Upload(header+new string('x',1800)+"\n");await Work();
            Check((await service.GetAsync(longRaw.JobId,"owner",default)).Invalid==1,"long invalid source line fits actual staging width without bulk-copy failure");
            await using(var length=new SqlCommand($"SELECT DATALENGTH(DuLieuGoc) FROM dbo.ChamCongImportStaging WHERE ImportJobId={longRaw.JobId};",setup))
                Check(Convert.ToInt32(await length.ExecuteScalarAsync())==2000,"DuLieuGoc is capped at 1000 Unicode characters");
            await service.CancelAsync(longRaw.JobId,"owner",default);
            await using(var consistency=new SqlCommand("""
                SELECT COUNT(*) FROM dbo.ChamCongImportJob j JOIN dbo.ChamCongImportJobMetadata m ON m.ImportJobId=j.Id
                WHERE j.TrungLap<>m.TrungTrongFile+m.DaTonTai;
                """,setup))
                Check(Convert.ToInt32(await consistency.ExecuteScalarAsync())==0,"public TrungLap stays consistent with split API duplicate counters");
            // Retention uses metadata columns without referencing invented columns on the public job.
            var expired=await Upload();await service.CancelAsync(expired.JobId,"owner",default);
            await Execute($"UPDATE dbo.ChamCongImportJob SET CompletedAt=DATEADD(day,-31,SYSUTCDATETIME()) WHERE Id={expired.JobId};");
            await repository.CleanupAsync(default);
            await using(var deleted=new SqlCommand($"SELECT FileDeletedAt FROM dbo.ChamCongImportJobMetadata WHERE ImportJobId={expired.JobId};",setup))
                Check(await deleted.ExecuteScalarAsync() is DateTime,"retention records file deletion in metadata using actual schema");
            async Task WaitForSqlWait(int sessionId, Func<string,bool> matches)
            {
                var watch=System.Diagnostics.Stopwatch.StartNew();
                while(watch.Elapsed<TimeSpan.FromSeconds(6))
                {
                    await using var waiting=new SqlCommand("SELECT wait_type FROM sys.dm_exec_requests WHERE session_id=@Id;",setup);
                    waiting.Parameters.AddWithValue("@Id",sessionId);
                    var value=await waiting.ExecuteScalarAsync();
                    if(value is string wait && matches(wait))return;
                    await Task.Delay(20);
                }
                throw new Exception("SQL worker did not reach the expected wait");
            }
            var duringStage=await Upload();
            await using(var lease=await repository.TryClaimAsync(default)??throw new Exception("No stage claim"))
            {
                var batch=new List<AttendanceDatRow>();await using var source=storage.OpenRead(lease.Job.StorageKey);
                await foreach(var item in parser.ReadAsync(source,default))batch.Add(item);
                await Execute("""
                    CREATE TRIGGER dbo.TestStageDelay ON dbo.ChamCongImportStaging AFTER UPDATE AS
                    IF EXISTS(SELECT 1 FROM inserted i JOIN deleted d ON d.Id=i.Id WHERE d.TrangThai=0 AND i.TrangThai=1)
                    WAITFOR DELAY '00:00:03';
                    """);
                var staging=repository.StageAsync(lease,batch,default);
                await WaitForSqlWait(lease.Connection.ServerProcessId,w=>w=="WAITFOR");
                var clock=System.Diagnostics.Stopwatch.StartNew();
                Check((await service.GetAsync(duringStage.JobId,"owner",default)).Status=="PROCESSING"
                    && clock.Elapsed<TimeSpan.FromSeconds(1.5),"status returns while staging transaction is still busy");
                Check((await service.CancelAsync(duringStage.JobId,"owner",default)).Status=="CANCELLED","cancel proceeds during an in-flight staging batch");
                Check(!await staging,"cancel wins at parse checkpoint and rolls back the in-flight batch");
                await using(var count=new SqlCommand($"SELECT COUNT(*) FROM dbo.ChamCongImportStaging WHERE ImportJobId={duringStage.JobId};",setup))
                    Check(Convert.ToInt32(await count.ExecuteScalarAsync())==0,"cancelled staging did not persist rows after cancellation");
            }
            await Execute("DROP TRIGGER dbo.TestStageDelay;");
            var duringFinish=await Upload(header+row+row);
            await using(var lease=await repository.TryClaimAsync(default)??throw new Exception("No finish claim"))
            {
                var batch=new List<AttendanceDatRow>();await using var source=storage.OpenRead(lease.Job.StorageKey);
                await foreach(var item in parser.ReadAsync(source,default))batch.Add(item);
                await repository.StageAsync(lease,batch,default);
                await Execute("""
                    CREATE TRIGGER dbo.TestFinishDelay ON dbo.ChamCongImportStaging AFTER UPDATE AS
                    IF EXISTS(SELECT 1 FROM inserted i JOIN deleted d ON d.Id=i.Id WHERE d.TrangThai=1 AND i.TrangThai=2)
                    WAITFOR DELAY '00:00:03';
                    """);
                var finishing=repository.FinishParseAsync(lease,default);
                await WaitForSqlWait(lease.Connection.ServerProcessId,w=>w=="WAITFOR");
                Check((await service.GetAsync(duringFinish.JobId,"owner",default)).Status=="PROCESSING","status reads committed phase during duplicate validation");
                await service.CancelAsync(duringFinish.JobId,"owner",default);
                Check(!await finishing && (await service.GetAsync(duringFinish.JobId,"owner",default)).Status=="CANCELLED","late cancellation cannot be overwritten by READY");
            }
            await Execute("DROP TRIGGER dbo.TestFinishDelay;");
            settings.RawSchemaVerified=true;settings.Source="A";
            var duringImport=await Upload(header+"1\t000057\t000064\t2026-10-01 08:00:00\tI\n");await Work();
            await service.ConfirmAsync(duringImport.JobId,"owner",default);
            await using(var lease=await repository.TryClaimAsync(default)??throw new Exception("No import claim"))
            {
                // Keep the raw writer waiting to reproduce the production lock contention.
                await using var block=(SqlTransaction)await setup.BeginTransactionAsync();
                await using(var hold=new SqlCommand("DECLARE @Id bigint; SELECT TOP(1) @Id=Id FROM dbo.DuLieuChamCongGoc WITH(TABLOCKX,HOLDLOCK);",setup,block))
                    await hold.ExecuteNonQueryAsync();
                var importing=repository.ImportBatchAsync(lease,default);
                // The setup connection owns a transaction; use another connection to inspect wait state.
                await using var observer=new SqlConnection(connectionString);await observer.OpenAsync();
                var waitClock=System.Diagnostics.Stopwatch.StartNew();bool waiting=false;
                while(waitClock.Elapsed<TimeSpan.FromSeconds(6))
                {
                    await using var query=new SqlCommand("SELECT wait_type FROM sys.dm_exec_requests WHERE session_id=@Id;",observer);
                    query.Parameters.AddWithValue("@Id",lease.Connection.ServerProcessId);
                    if(await query.ExecuteScalarAsync() is string wait && wait.StartsWith("LCK_",StringComparison.Ordinal)){waiting=true;break;}
                    await Task.Delay(20);
                }
                Check(waiting,"worker is held on raw-table lock for concurrent polling regression");
                var pollClock=System.Diagnostics.Stopwatch.StartNew();
                var statuses=await Task.WhenAll(Enumerable.Range(0,20).Select(_=>service.GetAsync(duringImport.JobId,"owner",default)));
                Check(statuses.All(j=>j.Status=="IMPORTING") && pollClock.Elapsed<TimeSpan.FromSeconds(3),"20 concurrent GETs complete while raw insert is blocked, without waiting for worker transaction");
                await block.RollbackAsync();
                Check(await importing==1,"import continues and commits normally after raw lock is released");
                await repository.ImportBatchAsync(lease,default);
            }
            var locked=await Upload();await service.CancelAsync(locked.JobId,"owner",default);
            settings.StatusLockTimeoutMilliseconds=200;
            await using(var block=(SqlTransaction)await setup.BeginTransactionAsync())
            {
                await using(var hold=new SqlCommand($"UPDATE dbo.ChamCongImportJob SET TenFile='uncommitted.dat' WHERE Id={locked.JobId};",setup,block))await hold.ExecuteNonQueryAsync();
                var clock=System.Diagnostics.Stopwatch.StartNew();
                try{await repository.GetAsync(locked.JobId,"owner",default);throw new Exception("Dirty/blocked status returned");}
                catch(AttendanceImportException ex)when(ex.StatusCode==503 && ex.Message=="ATTENDANCE_IMPORT_STATUS_BUSY")
                {Check(clock.Elapsed<TimeSpan.FromSeconds(3),"external job-row lock returns bounded busy response instead of a 120-second request");}
                await block.RollbackAsync();
            }
            Check((await service.GetAsync(locked.JobId,"owner",default)).FileName=="sample.dat","status never exposed uncommitted job data");
            settings.StatusLockTimeoutMilliseconds=1000;
            Console.WriteLine("SQL fixture uses supplied job/staging DDL; raw production schema/partition performance is not asserted.");
            if(benchmarkRows>0)
            {
                settings.RawSchemaVerified=true; settings.Source="A"; settings.BatchSize=batchSize;
                string benchmarkFile=System.IO.Path.Combine(root,"benchmark-source.dat");
                await using(var writer=new StreamWriter(benchmarkFile,false,new UTF8Encoding(false)))
                {
                    await writer.WriteAsync(header);
                    for(int i=0;i<benchmarkRows;i++)
                        await writer.WriteLineAsync($"1\t000057\t000064\t{new DateTime(2026,10,10).AddSeconds(i).ToString("yyyy-MM-dd HH:mm:ss",System.Globalization.CultureInfo.InvariantCulture)}\tI");
                }
                ImportJobDto benchmark;
                await using(var input=File.OpenRead(benchmarkFile)) benchmark=await service.UploadAsync(input,"benchmark.dat","owner","benchmark",default);
                var timer=System.Diagnostics.Stopwatch.StartNew();await Work();timer.Stop();double parseSeconds=timer.Elapsed.TotalSeconds;
                await service.ConfirmAsync(benchmark.JobId,"owner",default);
                timer.Restart();await Work();timer.Stop();
                var finished=await service.GetAsync(benchmark.JobId,"owner",default);
                Check(finished.Status=="COMPLETED" && finished.Imported==benchmarkRows,"SQL benchmark imported every generated punch");
                await using var logCommand=new SqlCommand("SELECT used_log_space_in_bytes FROM sys.dm_db_log_space_usage;",setup);
                long logBytes=Convert.ToInt64(await logCommand.ExecuteScalarAsync());
                Console.WriteLine($"SQL_BENCHMARK rows={benchmarkRows} batchSize={batchSize} parseSeconds={parseSeconds:F3} importSeconds={timer.Elapsed.TotalSeconds:F3} usedLogSpaceBytes={logBytes} peakWorkingSetBytes={System.Diagnostics.Process.GetCurrentProcess().PeakWorkingSet64}");
            }
            await setup.CloseAsync();
        }
        finally
        {
            SqlConnection.ClearAllPools();
            if(!database.StartsWith("AttendanceImportV2Check_",StringComparison.Ordinal)||database.Length!=56)throw new Exception("Unsafe fixture database name");
            await Master($"ALTER DATABASE [{database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{database}];");
            if(Directory.Exists(root)){foreach(var file in Directory.GetFiles(root))File.Delete(file);Directory.Delete(root);}
        }
    }
    private sealed class TestEnvironment:IHostEnvironment
    {
        public string EnvironmentName{get;set;}="Test";public string ApplicationName{get;set;}="AttendanceImportChecks";
        public string ContentRootPath{get;set;}=Directory.GetCurrentDirectory();public IFileProvider ContentRootFileProvider{get;set;}=new NullFileProvider();
    }
}
