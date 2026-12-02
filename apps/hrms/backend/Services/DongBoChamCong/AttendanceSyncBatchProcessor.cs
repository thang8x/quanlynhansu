using System.Data;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Repositories.DongBoChamCong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Repositories.DongBoChamCong.AttendanceSyncRepository;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed partial class AttendanceSyncService
{
    private static DataTable Table(params (string Name,Type Type)[] columns)
    {
        var table=new DataTable();foreach(var column in columns)table.Columns.Add(column.Name,column.Type);return table;
    }
    private async Task ProcessChunkAsync(RawAttendanceEvent[] chunk,Func<RawAttendanceEvent,AttendanceRowResult> normalize,int? device,DotDongBoDto batch,
        SqlConnection connection,SqlTransaction transaction,string actor,long? retryOf,CancellationToken ct)
    {
        var normalized=chunk.Select(normalize).ToList();
        var valid=normalized.Where(r=>r.Data!=null).Select(r=>r.Data!).ToList();
        SqlParameter Rows(object rows)=>P("@Rows",SqlDbType.NVarChar,JsonSerializer.Serialize(rows),-1);
        var bounds=await repository.ReadAsync<AttendancePartitionBoundary>("PartitionBounds",connection,transaction,ct);
        var validJson=JsonSerializer.Serialize(valid);
        var devices=await repository.ReadAsync<AttendanceDeviceRow>("BulkDevices",connection,transaction,ct,P("@Rows",SqlDbType.NVarChar,validJson,-1));
        var mappings=await repository.ReadAsync<BatchMapping>("BulkMapping",connection,transaction,ct,P("@Rows",SqlDbType.NVarChar,validJson,-1));
        var employees=mappings.GroupBy(m=>m.RowNumber).ToDictionary(g=>g.Key,g=>AttendanceMappingResolver.UniqueEmployee(g.Select(m=>new AttendanceMappingRow{MaNhanVien=m.MaNhanVien})));
        var active=devices.Where(d=>d.IsActive).Select(d=>d.MaThietBi).ToHashSet();
        var accepted=new List<NormalizedAttendanceEvent>();
        var outcomes=new List<BatchOutcome>();
        using var errors=Table(("DotDongBoId",typeof(long)),("SoDongExcel",typeof(int)),("MaThietBi",typeof(int)),("MaNguoiDungMay",typeof(string)),
            ("ThoiGianQuetRaw",typeof(string)),("MaLoi",typeof(string)),("NoiDungLoi",typeof(string)),("RawData",typeof(string)),("TrangThai",typeof(string)),("CreatedAt",typeof(DateTime)));
        var rawByLine=chunk.ToDictionary(r=>r.RowNumber);
        foreach(var result in normalized)
        {
            var raw=rawByLine[result.RowNumber];
            var error=result.ErrorCode;
            if(error==null && !active.Contains(result.Data!.DeviceId))error=C.DeviceUnknown;
            if(error==null && !AttendancePartitionPolicy.Contains(result.Data!.Timestamp,bounds))error=C.TimeOutOfRange;
            if(error==null){accepted.Add(result.Data!);continue;}
            errors.Rows.Add(batch.Id,raw.RowNumber,(object?)result.Data?.DeviceId??(int.TryParse(raw.Device,out var rawDevice) && rawDevice>0?(object)rawDevice:DBNull.Value),
                raw.UserId.Length>C.UserIdMaxLength || raw.UserId.Any(c=>c>127)?DBNull.Value:raw.UserId,
                raw.Timestamp.Length>100?raw.Timestamp[..100]:raw.Timestamp,error,error,JsonSerializer.Serialize(raw),C.NewError,Now());
            outcomes.Add(new(raw.RowNumber,C.StageError,false,C.NewError));batch.SoBanGhiLoi++;
        }
        // Range locks on the unique key index serialize competing imports of the same keys.
        var unique=accepted.DistinctBy(r=>r.DeduplicationKey).OrderBy(r=>r.DeduplicationKey,StringComparer.Ordinal).ToList();
        var uniqueJson=JsonSerializer.Serialize(unique);
        var keys=await repository.ReadAsync<BatchIdentity>("BulkKeys",connection,transaction,ct,P("@Rows",SqlDbType.NVarChar,uniqueJson,-1));
        var existing=await repository.ReadAsync<BatchIdentity>("BulkRaw",connection,transaction,ct,P("@Rows",SqlDbType.NVarChar,uniqueJson,-1));
        var identities=existing.GroupBy(r=>r.DeduplicationKey).ToDictionary(g=>g.Key,g=>g.OrderBy(r=>r.Id).First());
        var identitiesById=existing.ToDictionary(r=>(r.DeduplicationKey,r.Id));
        foreach(var key in keys)
        {
            if(!identitiesById.TryGetValue((key.DeduplicationKey,key.Id),out var identity))throw new BusinessException(C.SqlInsertFailed);
            identities[key.DeduplicationKey]=identity;
        }
        using var inserts=Table(("ThoiGianQuet",typeof(DateTime)),("MaThietBi",typeof(int)),("MaNguoiDungMay",typeof(string)),("MaNhanVien",typeof(string)),
            ("Nguon",typeof(string)),("LoaiSuKien",typeof(string)),("MaSuKienNguon",typeof(string)),("MaYeuCauBoSung",typeof(string)),("LyDo",typeof(string)),
            ("CreatedBy",typeof(string)),("CreatedAt",typeof(DateTime)),("DotDongBoId",typeof(long)));
        var newlyInserted=new HashSet<string>();
        var signalRows=new Dictionary<string,(NormalizedAttendanceEvent Row,string Employee,bool MappingChanged)>();
        var mappingUpdates=new List<object>();
        foreach(var row in unique)
        {
            employees.TryGetValue(row.RowNumber,out var employee);
            if(!identities.TryGetValue(row.DeduplicationKey,out var old))
            {
                inserts.Rows.Add(row.Timestamp,row.DeviceId,row.DeviceUserId,(object?)employee??DBNull.Value,C.RawSource,row.EventCode,C.SourceEvent,C.EmptyValue,C.EmptyValue,actor,Now(),batch.Id);
                newlyInserted.Add(row.DeduplicationKey);
                if(employee!=null)signalRows[row.DeduplicationKey]=(row,employee,false);
            }
            else if(old.MaNhanVien==null && employee!=null)
            {
                mappingUpdates.Add(new {old.Id,row.Timestamp,Employee=employee});
                signalRows[row.DeduplicationKey]=(row,employee,true);
            }
        }
        if(mappingUpdates.Count>0)
        {
            await repository.ExecuteAsync("BulkAttachMapping",connection,transaction,ct,Rows(mappingUpdates));
            foreach(var (key,value) in signalRows.Where(kv=>kv.Value.MappingChanged))identities[key].MaNhanVien=value.Employee;
        }
        await repository.BulkAsync("dbo.DuLieuChamCongGoc",inserts,connection,transaction,ct);
        if(inserts.Rows.Count>0)
        {
            existing=await repository.ReadAsync<BatchIdentity>("BulkRaw",connection,transaction,ct,P("@Rows",SqlDbType.NVarChar,uniqueJson,-1));
            identities=existing.GroupBy(r=>r.DeduplicationKey).ToDictionary(g=>g.Key,g=>g.OrderBy(r=>r.Id).First());
            identitiesById=existing.ToDictionary(r=>(r.DeduplicationKey,r.Id));
            foreach(var key in keys)identities[key.DeduplicationKey]=identitiesById[(key.DeduplicationKey,key.Id)];
        }
        using var claims=Table(("DeduplicationKey",typeof(string)),("MaThietBi",typeof(int)),("MaNguoiDungMay",typeof(string)),("ThoiGianQuet",typeof(DateTime)),("LoaiSuKien",typeof(string)),("RawPunchId",typeof(long)),("DotDongBoId",typeof(long)));
        var claimed=keys.Select(k=>k.DeduplicationKey).ToHashSet();
        foreach(var row in unique.Where(r=>!claimed.Contains(r.DeduplicationKey)))
            claims.Rows.Add(row.DeduplicationKey,row.DeviceId,row.DeviceUserId,row.Timestamp,row.EventCode,identities[row.DeduplicationKey].Id,batch.Id);
        await repository.BulkAsync("dbo.ChamCongDedupeKey",claims,connection,transaction,ct);
        var periods=await repository.ReadAsync<BatchPeriod>("BulkPeriods",connection,transaction,ct,
            Rows(signalRows.Values.Select(v=>new {v.Row.DeduplicationKey,v.Row.Timestamp,v.Employee})));
        using var outbox=Table(("DeduplicationKey",typeof(string)),("MaNhanVien",typeof(string)),("ThoiGianQuet",typeof(DateTime)),("EventType",typeof(string)),("DotDongBoId",typeof(long)),("CreatedAt",typeof(DateTime)));
        var periodsByKey=periods.ToLookup(p=>p.DeduplicationKey);
        foreach(var (key,value) in signalRows)
        {
            if(value.MappingChanged)outbox.Rows.Add(key,value.Employee,value.Row.Timestamp,C.MappingUpdated,batch.Id,Now());
            var kind=AttendancePeriodPolicy.Signal(periodsByKey[key].Select(p=>new AttendancePeriodRow{TrangThai=p.TrangThai}));
            if(kind==C.LateData)batch.SoLogDenMuon++;
            outbox.Rows.Add(key,value.Employee,value.Row.Timestamp,kind,batch.Id,Now());
        }
        await repository.BulkAsync("dbo.ChamCongRecalculationOutbox",outbox,connection,transaction,ct);
        var counted=new HashSet<string>();
        foreach(var row in accepted)
        {
            var isNew=newlyInserted.Contains(row.DeduplicationKey) && counted.Add(row.DeduplicationKey);
            var unmapped=identities[row.DeduplicationKey].MaNhanVien==null;
            if(isNew){batch.SoBanGhiMoi++;if(unmapped)batch.SoBanGhiChuaMapping++;}else batch.SoBanGhiTrung++;
            outcomes.Add(new(row.RowNumber,isNew?C.StageAccepted:C.StageDuplicate,unmapped,C.ResolvedError));
            batch.BatDauDuLieu=batch.BatDauDuLieu==null || row.Timestamp<batch.BatDauDuLieu?row.Timestamp:batch.BatDauDuLieu;
            batch.KetThucDuLieu=batch.KetThucDuLieu==null || row.Timestamp>batch.KetThucDuLieu?row.Timestamp:batch.KetThucDuLieu;
        }
        await repository.BulkAsync("dbo.LoiDongBoChamCong",errors,connection,transaction,ct);
        await repository.ExecuteAsync("BulkStageOutcome",connection,transaction,ct,Rows(outcomes),P("@Id",SqlDbType.BigInt,batch.Id));
        if(retryOf.HasValue)
        {
            await repository.ExecuteAsync("BulkStageOutcome",connection,transaction,ct,Rows(outcomes),P("@Id",SqlDbType.BigInt,retryOf));
            await repository.ExecuteAsync("BulkRetryErrors",connection,transaction,ct,Rows(outcomes),P("@Id",SqlDbType.BigInt,retryOf),P("@Actor",SqlDbType.NVarChar,actor,50),P("@Now",SqlDbType.DateTime2,Now()));
        }
        await repository.ExecuteAsync("BulkMarkDeviceSync",connection,transaction,ct,
            Rows(accepted.Select(r=>r.DeviceId).Distinct()),P("@Now",SqlDbType.DateTime2,Now()));
        batch.TongBanGhi+=chunk.Length;
    }
    private sealed record BatchOutcome(int RowNumber,string Status,bool Unmapped,string ErrorStatus);
    public sealed class BatchMapping {public int RowNumber{get;set;} public string MaNhanVien{get;set;}="";}
    public sealed class BatchIdentity {public string DeduplicationKey{get;set;}="";public long Id{get;set;} public DateTime ThoiGianQuet{get;set;}public string? MaNhanVien{get;set;}}
    public sealed class BatchPeriod {public string DeduplicationKey{get;set;}="";public string TrangThai{get;set;}="";}
}
