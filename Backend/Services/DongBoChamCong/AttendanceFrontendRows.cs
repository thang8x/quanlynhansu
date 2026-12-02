using System.Globalization;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Dto.DongBoChamCong;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed class AttendanceRowsRequest
{
    public List<AttendanceFrontendRow> Rows {get;set;}=[];
}
public sealed class AttendanceFrontendRow
{
    public int Line {get;set;}
    public int MachineNo {get;set;}
    public string? User {get;set;}
    public string? Time {get;set;}
    [GraphQLType(typeof(HotChocolate.Types.AnyType))]
    public JsonElement EventType {get;set;}
    [GraphQLType(typeof(HotChocolate.Types.AnyType))]
    public JsonElement RawStatus {get;set;}
    [GraphQLType(typeof(HotChocolate.Types.AnyType))]
    public JsonElement Raw {get;set;}
    public string? Status {get;set;}
    public string? Message {get;set;}
}
public static class AttendanceFrontendRows
{
    public static List<RawAttendanceEvent> ToEvents(AttendanceRowsRequest request)=>ToEvents(request.Rows);
    public static List<RawAttendanceEvent> ToEvents(IReadOnlyList<AttendanceFrontendRow> input)
    {
        if(input==null || input.Count is 0 or >C.MaxRows || input.Any(r=>r==null))throw new BusinessException(C.RowInvalid);
        var rows=new List<RawAttendanceEvent>(input.Count);
        foreach(var (row,index) in input.Select((row,index)=>(row,index)))
        {
            var time=row.Time??"";
            // Offset tường minh phải đổi sang giờ Việt Nam; không phụ thuộc timezone máy chủ backend.
            if(DateTimeOffset.TryParseExact(time,["yyyy-MM-dd'T'HH:mm:sszzz","yyyy-MM-dd'T'HH:mm:ss'Z'"],CultureInfo.InvariantCulture,DateTimeStyles.AssumeUniversal,out var offset))
                time=TimeZoneInfo.ConvertTimeBySystemTimeZoneId(offset,C.LocalTimeZone).ToString(C.LocalTimeFormat,CultureInfo.InvariantCulture);
            var eventValue=row.EventType.ValueKind switch {JsonValueKind.String=>row.EventType.GetString(),JsonValueKind.Number=>row.EventType.GetRawText(),_=>null};
            var error=eventValue is null or "" or "1" or "0" or C.InEvent or C.OutEvent or C.UnknownEvent?null:C.RowInvalid;
            // Giữ line nguồn để trả lỗi đúng dòng; status/message từ FE không được xem là kết quả validation.
            rows.Add(new(row.Line>0?row.Line:index+1,row.User??"",time,false,row.MachineNo.ToString(CultureInfo.InvariantCulture),eventValue,ValidationError:error));
        }
        if(rows.Select(r=>r.RowNumber).Distinct().Count()!=rows.Count)throw new BusinessException(C.RowInvalid);
        return rows;
    }
}

