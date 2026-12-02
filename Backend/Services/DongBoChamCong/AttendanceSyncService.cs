using System.Data;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Repositories.DongBoChamCong;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Options;
using static HrmsApi.Repositories.DongBoChamCong.AttendanceSyncRepository;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed partial class AttendanceSyncService(AttendanceSyncRepository repository,AttendanceNormalizer normalizer,
    AttendanceMappingResolver mapping,IOptions<AttendanceImportOptions> options,ILogger<AttendanceSyncService> logger)
{
    private static DateTime Now()=>TimeZoneInfo.ConvertTimeBySystemTimeZoneId(DateTimeOffset.UtcNow,C.LocalTimeZone).DateTime;
    private void Enabled(){if(!options.Value.PersistenceEnabled)throw new BusinessException(C.SchemaRequired);}
    private async Task ValidateSchema(SqlConnection connection,CancellationToken ct)
    {
        var schema=await repository.ReadAsync<AttendanceSchemaColumn>("Schema",connection,null,ct);
        var required=new Dictionary<string,string[]> {
            ["DuLieuChamCongGoc"]=["Id","ThoiGianQuet","MaThietBi","MaNguoiDungMay","MaNhanVien","Nguon","LoaiSuKien","CreatedAt","CreatedBy","DotDongBoId","MaSuKienNguon","MaYeuCauBoSung","LyDo"],
            ["DotDongBoChamCong"]=["Id","ProfileJson","SoLogDenMuon","RetryOfDotDongBoId","TongBanGhi","SoBanGhiMoi","SoBanGhiTrung","SoBanGhiLoi","SoBanGhiChuaMapping"],
            ["ThietBiChamCong"]=["MaThietBi","IsActive","LanDongBoCuoi"]
        };
        if(required.Any(t=>t.Value.Any(c=>!schema.Any(s=>s.TableName==t.Key && s.ColumnName==c)))
            || !schema.Any(s=>s.TableName=="DuLieuChamCongGoc" && s.ColumnName=="Nguon" && (s.TypeName is "char" or "varchar") && s.MaxLength>=1)
            || !schema.Any(s=>s.TableName=="DuLieuChamCongGoc" && s.ColumnName=="ThoiGianQuet" && s.TypeName=="datetime2" && s.Scale==0)
           )throw new BusinessException(C.SchemaRequired);
        mapping.Validate(schema);
    }
    public async Task<DotDongBoDto> GetAsync(long id,CancellationToken ct)
    {
        Enabled();if(id<=0)throw new BusinessException(C.NotFound);
        await using var connection=await repository.OpenAsync(ct);
        return (await repository.ReadAsync<DotDongBoDto>("Batch",connection,null,ct,P("@Id",SqlDbType.BigInt,id))).SingleOrDefault() ?? throw new BusinessException(C.NotFound);
    }
    public async Task<List<DotDongBoDto>> ListAsync(string? status,int page,int pageSize,CancellationToken ct)
    {
        Enabled();Page(page,pageSize);
        if(status!=null && status is not (C.Running or C.Success or C.Partial or C.Failed or C.Pending))throw new BusinessException(C.RowInvalid);
        await using var connection=await repository.OpenAsync(ct);
        return await repository.ReadAsync<DotDongBoDto>("Batches",connection,null,ct,P("@Status",SqlDbType.VarChar,status,20),P("@Offset",SqlDbType.Int,(page-1)*pageSize),P("@PageSize",SqlDbType.Int,pageSize));
    }
    public async Task<List<LoiDongBoDto>> ErrorsAsync(long id,int page,int pageSize,CancellationToken ct)
    {
        _=await GetAsync(id,ct);Page(page,pageSize);await using var connection=await repository.OpenAsync(ct);
        return await repository.ReadAsync<LoiDongBoDto>("Errors",connection,null,ct,P("@Id",SqlDbType.BigInt,id),P("@Offset",SqlDbType.Int,(page-1)*pageSize),P("@PageSize",SqlDbType.Int,pageSize));
    }
    private static void Page(int page,int size){if(page<1 || size<1 || size>C.MaxPageSize || page>int.MaxValue/C.MaxPageSize)throw new BusinessException(C.RowInvalid);}
    public async Task<DotDongBoDto> RetryAsync(long id,string actor,CancellationToken ct)
    {
        var previous=await GetAsync(id,ct);
        if(previous.TrangThai==C.Running && previous.BatDauDongBo>Now().AddMinutes(-C.StaleRetryMinutes))throw new BusinessException(C.RowInvalid);
        await using var connection=await repository.OpenAsync(ct);
        var stage=await repository.ReadAsync<AttendanceStageRow>("RetryStage",connection,null,ct,P("@Id",SqlDbType.BigInt,id),P("@Pending",SqlDbType.VarChar,C.Pending,20),P("@Error",SqlDbType.VarChar,C.StageError,20));
        if(stage.Count==0)throw new BusinessException(C.NothingToRetry);
        var rows=stage.Select(r=>JsonSerializer.Deserialize<RawAttendanceEvent>(r.RawData) ?? throw new BusinessException(C.RowInvalid)).ToList();
        if(previous.PhuongThuc==C.FrontendMethod)return await SaveRowsAsync(rows,normalizer.NormalizeFrontend,previous.MaThietBi,actor,ct,id);
        var profile=JsonSerializer.Deserialize<ExcelImportProfile>(previous.ProfileJson) ?? throw new BusinessException(C.ProfileInvalid);
        return await ImportAsync(new(){Rows=rows,Profile=profile,FileName=previous.TenFile ?? "",Hash=previous.FileHashSHA256 ?? "",Size=previous.FileSizeBytes ?? 0},previous.MaThietBi,actor,ct,id,previous.PhuongThuc,previous.NguonDuLieu);
    }
    public async Task<DotDongBoDto> RecordFileFailureAsync(string name,long size,string profileId,int? device,string actor,string code,CancellationToken ct)
    {
        Enabled();await using var connection=await repository.OpenAsync(ct);await ValidateSchema(connection,ct);
        var profile=options.Value.Profiles.FirstOrDefault(p=>p.Id==profileId);
        var safeName=System.IO.Path.GetFileName(name);if(safeName.Length>260)safeName=safeName[..260];
        var batch=new DotDongBoDto {MaThietBi=device,PhuongThuc=C.Excel,NguonDuLieu=C.FileSource,TenFile=safeName,FileSizeBytes=size,
            CreatedBy=actor,TrangThai=C.Failed,BatDauDongBo=Now(),KetThucDongBo=Now(),ThongBao=code};
        await using var transaction=(SqlTransaction)await connection.BeginTransactionAsync(ct);
        batch.Id=await repository.ScalarAsync("CreateBatch",connection,transaction,ct,
            P("@Device",SqlDbType.Int,device),P("@Method",SqlDbType.VarChar,C.Excel,10),P("@Source",SqlDbType.VarChar,C.FileSource,10),
            P("@File",SqlDbType.NVarChar,safeName,260),P("@Hash",SqlDbType.Char,null,64),P("@Size",SqlDbType.BigInt,size),P("@Now",SqlDbType.DateTime2,batch.BatDauDongBo),
            P("@Status",SqlDbType.VarChar,C.Failed,20),P("@User",SqlDbType.NVarChar,actor,50),P("@Profile",SqlDbType.NVarChar,JsonSerializer.Serialize(profile ?? new ExcelImportProfile()),-1),P("@Retry",SqlDbType.BigInt,null));
        await repository.ExecuteAsync("Error",connection,transaction,ct,P("@Batch",SqlDbType.BigInt,batch.Id),P("@Row",SqlDbType.Int,null),P("@Device",SqlDbType.Int,device),P("@UserId",SqlDbType.NVarChar,null,1000),
            P("@RawTime",SqlDbType.NVarChar,null,100),P("@Code",SqlDbType.VarChar,code,50),P("@RawData",SqlDbType.NVarChar,null,-1),P("@Status",SqlDbType.VarChar,C.NewError,20),P("@Now",SqlDbType.DateTime2,Now()));
        await UpdateAsync(batch,connection,transaction,ct);await transaction.CommitAsync(ct);return batch;
    }
    public async Task<DotDongBoDto> ImportAsync(AttendanceReadFile file,int? selectedDevice,string actor,CancellationToken ct,long? retryOf=null,string method=C.Excel,string dataSource=C.FileSource)
    {
        if(!((method==C.Excel && dataSource==C.FileSource) || (method==C.Sdk && dataSource==C.DeviceSource)))throw new BusinessException(C.RowInvalid);
        AttendanceNormalizer.ValidateProfile(file.Profile);
        return await SaveRowsAsync(file.Rows,r=>normalizer.Normalize(r,file.Profile,selectedDevice),selectedDevice,actor,ct,retryOf,method,dataSource,
            JsonSerializer.Serialize(file.Profile),file.FileName,file.Hash,file.Size);
    }
    private async Task<DotDongBoDto> SaveRowsAsync(List<RawAttendanceEvent> rows,Func<RawAttendanceEvent,AttendanceRowResult> normalize,
        int? selectedDevice,string actor,CancellationToken ct,long? retryOf=null,string method=C.FrontendMethod,string dataSource=C.RawSource,
        string profileJson="{}",string? fileName=null,string? hash=null,long? size=null)
    {
        //Enabled();
        if(rows.Count>C.MaxRows || rows.Select(r=>r.RowNumber).Distinct().Count()!=rows.Count || string.IsNullOrWhiteSpace(actor) || actor.Length>50)throw new BusinessException(C.RowInvalid);
        await using var connection=await repository.OpenAsync(ct);
        //await ValidateSchema(connection,ct);
        var batch=new DotDongBoDto {MaThietBi=selectedDevice,PhuongThuc=method,NguonDuLieu=dataSource,TenFile=fileName,
            FileHashSHA256=hash,FileSizeBytes=size,CreatedBy=actor,TrangThai=C.Running,BatDauDongBo=Now(),RetryOfDotDongBoId=retryOf};
        //await using(var transaction=(SqlTransaction)await connection.BeginTransactionAsync(ct))
        //{
        //    batch.Id=await repository.ScalarAsync("CreateBatch",connection,transaction,ct,
        //        P("@Device",SqlDbType.Int,selectedDevice),P("@Method",SqlDbType.VarChar,method,10),P("@Source",SqlDbType.VarChar,dataSource,10),
        //        P("@File",SqlDbType.NVarChar,fileName,260),P("@Hash",SqlDbType.Char,hash,64),P("@Size",SqlDbType.BigInt,size),
        //        P("@Now",SqlDbType.DateTime2,batch.BatDauDongBo),P("@Status",SqlDbType.VarChar,C.Running,20),P("@User",SqlDbType.NVarChar,actor,50),
        //        P("@Profile",SqlDbType.NVarChar,profileJson,-1),P("@Retry",SqlDbType.BigInt,retryOf));
        //    if(batch.Id<=0)throw new BusinessException(C.SqlInsertFailed);
        //    await repository.StageAsync(batch.Id,rows,connection,transaction,ct);await transaction.CommitAsync(ct);
        //}
        try
        {
            foreach(var chunk in rows.Chunk(C.BatchSize))
            {
                var checkpoint=JsonSerializer.Serialize(batch);
                await using var transaction=(SqlTransaction)await connection.BeginTransactionAsync(ct);
                try
                {
                    await ProcessChunkAsync(chunk,normalize,selectedDevice,batch,connection,transaction,actor,retryOf,ct);
                    await UpdateAsync(batch,connection,transaction,ct);await transaction.CommitAsync(ct);
                }
                catch
                {
                    batch=JsonSerializer.Deserialize<DotDongBoDto>(checkpoint)!;
                    try { await transaction.RollbackAsync(CancellationToken.None); }
                    catch(Exception rollbackError) { logger.LogError(rollbackError,"Attendance rollback failed for {BatchId}",batch.Id); }
                    throw;
                }
            }
            batch.TrangThai=batch.SoBanGhiLoi==0?C.Success:batch.SoBanGhiMoi+batch.SoBanGhiTrung>0?C.Partial:C.Failed;
        }
        catch(Exception ex)
        {
            logger.LogError("Attendance batch {BatchId} failed ({ErrorType})",batch.Id,ex.GetType().Name);
            batch.TrangThai=batch.SoBanGhiMoi+batch.SoBanGhiTrung>0?C.Partial:C.Failed;batch.ThongBao=C.SqlInsertFailed;
            batch.KetThucDongBo=Now();
            await using var auditConnection=await repository.OpenAsync(CancellationToken.None);
            await using var auditTransaction=(SqlTransaction)await auditConnection.BeginTransactionAsync(CancellationToken.None);
            // Reconcile committed staging outcomes, including a commit whose acknowledgement was lost.
            var persisted=await repository.ReadAsync<AttendanceStageRow>("Stage",auditConnection,auditTransaction,CancellationToken.None,P("@Id",SqlDbType.BigInt,batch.Id));
            var remaining=persisted.Where(r=>r.ValidationStatus==C.Pending).Select(r=>JsonSerializer.Deserialize<RawAttendanceEvent>(r.RawData)!).ToList();
            batch.SoBanGhiMoi=persisted.Count(r=>r.ValidationStatus==C.StageAccepted);
            batch.SoBanGhiTrung=persisted.Count(r=>r.ValidationStatus==C.StageDuplicate);
            batch.SoBanGhiLoi=persisted.Count(r=>r.ValidationStatus==C.StageError);
            batch.SoBanGhiChuaMapping=persisted.Count(r=>r.ValidationStatus==C.StageAccepted && r.IsUnmapped);
            batch.SoLogDenMuon=(int)await repository.ScalarAsync("OutboxCount",auditConnection,auditTransaction,CancellationToken.None,P("@Id",SqlDbType.BigInt,batch.Id),P("@Kind",SqlDbType.VarChar,C.LateData,30));
            batch.TongBanGhi=batch.SoBanGhiMoi+batch.SoBanGhiTrung+batch.SoBanGhiLoi;
            batch.TrangThai=batch.SoBanGhiMoi+batch.SoBanGhiTrung>0?C.Partial:C.Failed;
            var acceptedTimes=persisted.Where(r=>r.ValidationStatus is C.StageAccepted or C.StageDuplicate)
                .Select(r=>normalize(JsonSerializer.Deserialize<RawAttendanceEvent>(r.RawData)!).Data?.Timestamp).Where(t=>t.HasValue).Select(t=>t!.Value).ToList();
            batch.BatDauDuLieu=acceptedTimes.Count==0?null:acceptedTimes.Min();batch.KetThucDuLieu=acceptedTimes.Count==0?null:acceptedTimes.Max();
            await repository.TechnicalErrorsAsync(batch.Id,remaining,Now(),auditConnection,auditTransaction,CancellationToken.None);
            batch.SoBanGhiLoi+=remaining.Count;batch.TongBanGhi+=remaining.Count;
            await UpdateAsync(batch,auditConnection,auditTransaction,CancellationToken.None);await auditTransaction.CommitAsync(CancellationToken.None);
            return batch;
        }
        batch.KetThucDongBo=Now();
        // Persist truthful terminal status even if the HTTP request was cancelled.
        await using var finalConnection=await repository.OpenAsync(CancellationToken.None);
        await UpdateAsync(batch,finalConnection,null,CancellationToken.None);return batch;
    }
    private Task<int> UpdateAsync(DotDongBoDto batch,SqlConnection connection,SqlTransaction? transaction,CancellationToken ct)=>repository.ExecuteAsync("UpdateBatch",connection,transaction,ct,
        P("@Id",SqlDbType.BigInt,batch.Id),P("@Total",SqlDbType.Int,batch.TongBanGhi),P("@New",SqlDbType.Int,batch.SoBanGhiMoi),P("@Duplicate",SqlDbType.Int,batch.SoBanGhiTrung),P("@Errors",SqlDbType.Int,batch.SoBanGhiLoi),
        P("@Unmapped",SqlDbType.Int,batch.SoBanGhiChuaMapping),P("@Late",SqlDbType.Int,batch.SoLogDenMuon),P("@From",SqlDbType.DateTime2,batch.BatDauDuLieu),P("@To",SqlDbType.DateTime2,batch.KetThucDuLieu),P("@Status",SqlDbType.VarChar,batch.TrangThai,20),
        P("@Message",SqlDbType.NVarChar,batch.ThongBao,1000),P("@Finished",SqlDbType.DateTime2,batch.KetThucDongBo));
}
