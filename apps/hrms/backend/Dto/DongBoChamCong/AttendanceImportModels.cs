namespace HrmsApi.Dto.DongBoChamCong;

public sealed class AttendanceImportOptions
{
    public bool PersistenceEnabled { get; set; }
    public List<ExcelImportProfile> Profiles { get; set; } = [];
}
public sealed class ExcelImportProfile
{
    public string Id { get; set; } = "";
    public string SheetName { get; set; } = "";
    public int HeaderRow { get; set; } = 1;
    public string UserIdColumn { get; set; } = "";
    public string TimestampColumn { get; set; } = "";
    public string? DeviceColumn { get; set; }
    public string? EventColumn { get; set; }
    public string TimeZoneId { get; set; } = "";
    public string[] DateFormats { get; set; } = [];
    public string UnknownEventCode { get; set; } = "U";
    public Dictionary<string,string> EventCodes { get; set; } = [];
}
public sealed record RawAttendanceEvent(int RowNumber, string UserId, string Timestamp, bool NumericTimestamp,
    string? Device, string? Event, bool NumericUserId=false, bool Date1904=false, string? ValidationError=null);
public sealed record NormalizedAttendanceEvent(int RowNumber, int DeviceId, string DeviceUserId, DateTime Timestamp,
    string EventCode, string DeduplicationKey);
public sealed record AttendanceRowResult(int RowNumber, NormalizedAttendanceEvent? Data, string? ErrorCode);
public sealed class AttendancePreview
{
    public string ValidationScope { get; set; } = "FORMAT_ONLY";
    public int TongBanGhi { get; set; }
    public int SoDongHopLe { get; set; }
    public int SoDongLoi { get; set; }
    public string FileHashSHA256 { get; set; } = "";
    public string TimeZoneId { get; set; } = "";
    public List<AttendanceRowResult> Preview { get; set; } = [];
    public Dictionary<string,int> LoiTheoMa { get; set; } = [];
}
