using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed class AttendanceNormalizer
{
    public static void ValidateProfile(ExcelImportProfile profile)
    {
        if(string.IsNullOrWhiteSpace(profile.Id) || string.IsNullOrWhiteSpace(profile.SheetName)
            || profile.HeaderRow<1 || profile.HeaderRow>C.MaxRows || string.IsNullOrWhiteSpace(profile.UserIdColumn)
            || string.IsNullOrWhiteSpace(profile.TimestampColumn) || profile.DateFormats.Length==0
            || string.IsNullOrWhiteSpace(profile.TimeZoneId) || (profile.UnknownEventCode.Length>0 && !Code(profile.UnknownEventCode))
            || profile.EventCodes.Values.Any(v=>!Code(v))) throw new BusinessException(C.ProfileInvalid);
        try { _=TimeZoneInfo.FindSystemTimeZoneById(profile.TimeZoneId); }
        catch(Exception ex) when(ex is TimeZoneNotFoundException or InvalidTimeZoneException) { throw new BusinessException(C.ProfileInvalid); }
        var columns=new[]{profile.UserIdColumn,profile.TimestampColumn,profile.DeviceColumn,profile.EventColumn}.Where(v=>!string.IsNullOrWhiteSpace(v)).ToList();
        if(columns.Distinct(StringComparer.OrdinalIgnoreCase).Count()!=columns.Count)throw new BusinessException(C.ProfileInvalid);
    }
    private static bool Code(string? value) => value is {Length:C.EventCodeLength} && value is "I" or "O" or C.UnknownEvent;
    public AttendanceRowResult Normalize(RawAttendanceEvent raw,ExcelImportProfile profile,int? selectedDevice)
        =>Normalize(raw,profile.DateFormats,profile.TimeZoneId,profile.EventCodes,profile.UnknownEventCode,selectedDevice);
    public AttendanceRowResult NormalizeFrontend(RawAttendanceEvent row)=>Normalize(row,
        FrontendDateFormats,C.LocalTimeZone,
        FrontendEventCodes,C.UnknownEvent,null);
    private static readonly string[] FrontendDateFormats = [C.DisplayTimeFormat, C.LocalTimeFormat, "yyyy-MM-dd'T'HH:mm:ss"];
    private static readonly Dictionary<string,string> FrontendEventCodes=new(){["1"]=C.InEvent,["0"]=C.OutEvent,[C.InEvent]=C.InEvent,[C.OutEvent]=C.OutEvent,[C.UnknownEvent]=C.UnknownEvent};
    private AttendanceRowResult Normalize(RawAttendanceEvent raw,string[] dateFormats,string timeZoneId,
        Dictionary<string,string> eventCodes,string unknownEventCode,int? selectedDevice)
    {
        AttendanceRowResult Error(string code)=>new(raw.RowNumber,null,code);
        if(raw.ValidationError!=null)return Error(raw.ValidationError);
        var user=raw.UserId.Trim();
        if(raw.NumericUserId || user.Length is 0 or >C.UserIdMaxLength || user.Any(c=>c is < '!' or > '~'))return Error(C.UserIdInvalid);
        int device;
        if(!string.IsNullOrWhiteSpace(raw.Device))
        {
            if(!int.TryParse(raw.Device,NumberStyles.None,CultureInfo.InvariantCulture,out device) || device<=0)return Error(C.DeviceUnknown);
            if(selectedDevice.HasValue && device!=selectedDevice.Value)return Error(C.DeviceAmbiguous);
        }
        else if(selectedDevice is >0)device=selectedDevice.Value;
        else return Error(C.DeviceUnknown);
        DateTime timestamp;
        if(raw.NumericTimestamp)
        {
            if(!double.TryParse(raw.Timestamp,NumberStyles.Float,CultureInfo.InvariantCulture,out var serial) || !double.IsFinite(serial) || serial<0)return Error(C.DateInvalid);
            try { timestamp=DateTime.FromOADate(serial+(raw.Date1904?1462:0)); }
            catch(ArgumentException) { return Error(C.DateInvalid); }
        }
        else if(!DateTime.TryParseExact(raw.Timestamp.Trim(),dateFormats,CultureInfo.InvariantCulture,DateTimeStyles.None,out timestamp))return Error(C.DateInvalid);
        // Device local time is immutable. Do not infer UTC or the work date of overnight shifts.
        timestamp=DateTime.SpecifyKind(timestamp,DateTimeKind.Unspecified);
        if(timestamp.Ticks%TimeSpan.TicksPerSecond!=0)return Error(C.DateInvalid);
        var zone=TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
        if(zone.IsInvalidTime(timestamp) || zone.IsAmbiguousTime(timestamp))return Error(C.DateInvalid);
        var eventCode=eventCodes.TryGetValue(raw.Event?.Trim() ?? "",out var mapped)?mapped:unknownEventCode;
        if(raw.Event?.Trim()=="1")eventCode=C.InEvent;
        if(raw.Event?.Trim()=="0")eventCode=C.OutEvent;
        if(!Code(eventCode))return Error(C.RowInvalid);
        var key=Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(JsonSerializer.Serialize(new[]{device.ToString(CultureInfo.InvariantCulture),user,timestamp.ToString("yyyy-MM-ddTHH:mm:ss",CultureInfo.InvariantCulture),eventCode}))));
        return new(raw.RowNumber,new(raw.RowNumber,device,user,timestamp,eventCode,key),null);
    }
}
