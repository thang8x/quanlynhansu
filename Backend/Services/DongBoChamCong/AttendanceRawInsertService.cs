using System.Data;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Dto.DongBoChamCong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Repositories.DongBoChamCong.AttendanceSyncRepository;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed partial class AttendanceSyncService
{
    public async Task<AttendanceInsertResult> InsertRowsAsync(IReadOnlyList<AttendanceFrontendRow> rows,string actor,CancellationToken ct)
    {
        // Chỉ nhận rows đã được FE parse; giữ mã người dùng dạng chuỗi để bảo toàn số 0 đầu.
        var events=AttendanceFrontendRows.ToEvents(rows);
        if(string.IsNullOrWhiteSpace(actor) || actor.Length>50)throw new BusinessException(C.AccessDenied);
        var result=new AttendanceInsertResult {TongBanGhi=events.Count};
        var accepted=new List<NormalizedAttendanceEvent>(events.Count);

        // Kiểm tra từng dòng trước khi gửi SQL; lỗi một dòng không làm mất các dòng hợp lệ khác.
        foreach(var raw in events)
        {
            var normalized=normalizer.NormalizeFrontend(raw);
            if(normalized.Data!=null)accepted.Add(normalized.Data);
            else result.Loi.Add(new(raw.RowNumber,normalized.ErrorCode!));
        }
        if(accepted.Count>0)
        {
            await using var connection=await repository.OpenAsync(ct);
            var processed=0;
            // SQL map theo ngày hiệu lực, chống trùng và INSERT theo tập hợp trong cùng transaction.
            // Batch có giới hạn; retry an toàn vì SQL bỏ qua bản ghi đã có trong bảng gốc.
            foreach(var chunk in accepted.Chunk(C.BulkBatchSize))
            {
                SqlTransaction? transaction=null;
                try
                {
                    transaction=(SqlTransaction)await connection.BeginTransactionAsync(ct);
                    var counts=(await repository.ReadAsync<AttendanceSqlInsertCounts>("V1InsertRows",connection,transaction,ct,
                        P("@Rows",SqlDbType.NVarChar,JsonSerializer.Serialize(chunk),-1),
                        P("@Actor",SqlDbType.NVarChar,actor,50),P("@Now",SqlDbType.DateTime2,Now()),
                        P("@Source",SqlDbType.Char,C.RawSource,1),P("@SourceEvent",SqlDbType.VarChar,C.SourceEvent,5))).Single();
                    await transaction.CommitAsync(ct);
                    result.SoBanGhiMoi+=counts.SoBanGhiMoi;
                    result.SoBanGhiTrung+=counts.SoBanGhiTrung;
                    result.SoBanGhiChuaMapping+=counts.SoBanGhiChuaMapping;
                    processed+=chunk.Length;
                }
                catch(OperationCanceledException)
                {
                    // Hủy request phải rollback batch hiện tại và được resolver xử lý thành timeout.
                    try{if(transaction!=null)await transaction.RollbackAsync(CancellationToken.None);}
                    catch(Exception rollback){logger.LogError(rollback,"Attendance raw insert rollback failed after cancellation");}
                    throw;
                }
                catch(Exception ex)
                {
                    try{if(transaction!=null)await transaction.RollbackAsync(CancellationToken.None);}
                    catch(Exception rollback){logger.LogError(rollback,"Attendance raw insert rollback failed");}
                    logger.LogError(ex,"Attendance SQL insert failed for {Count} rows",chunk.Length);
                    foreach(var row in accepted.Skip(processed))result.Loi.Add(new(row.RowNumber,C.SqlInsertFailed));
                    break;
                }
                finally
                {
                    if(transaction!=null)await transaction.DisposeAsync();
                }
            }
        }
        // Chỉ tính thành công sau commit; lỗi validation và lỗi SQL đều được trả theo từng dòng.
        result.SoBanGhiLoi=result.Loi.Count;
        result.TrangThai=result.SoBanGhiLoi==0?C.Success:result.SoBanGhiMoi+result.SoBanGhiTrung>0?C.Partial:C.Failed;
        return result;
    }
}

public sealed class AttendanceSqlInsertCounts
{
    public int SoBanGhiMoi {get;set;}
    public int SoBanGhiTrung {get;set;}
    public int SoBanGhiChuaMapping {get;set;}
}



