namespace HrmsApi.Constants;

public static class ManualAssignmentConstants
{
    public const int MaxRows = 10_000;
    public const int BulkBatchSize = 1_000;
    public const string StageTable = "#ManualAssignmentRows";
    public const string Status = "1";
    public const string Source = "M";
    public const bool FullShift = true;
    public const bool FixedSchedule = true;
    public const string Insert = "INSERT";
    public const string Update = "UPDATE";
    public const string NotFound = "XEPCA_MANUAL_SCHEDULE_NOT_FOUND";
    public const string AmbiguousId = "XEPCA_MANUAL_AMBIGUOUS_ID";
    public const string EmployeeMismatch = "XEPCA_MANUAL_EMPLOYEE_MISMATCH";
    public const string NotEditable = "XEPCA_MANUAL_SCHEDULE_NOT_EDITABLE";
    public const string InvalidReference = "XEPCA_MANUAL_INVALID_REFERENCE";
    public const string Overlap = "XEPCA_MANUAL_TIME_OVERLAP";
    public const string SaveFailed = "XEPCA_MANUAL_SAVE_FAILED";

    public static bool IsBusinessError(string message) => message is NotFound or AmbiguousId
        or EmployeeMismatch or NotEditable or InvalidReference or Overlap or SaveFailed
        or ErrorMessagesCode.XepCa.Duplicate;
}
