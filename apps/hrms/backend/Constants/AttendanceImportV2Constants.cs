namespace HrmsApi.Constants;

public static class AttendanceImportV2Constants
{
    public const string Policy = "Attendance.Import";
    public const string Uploaded = "UPLOADED", Processing = "PROCESSING", Ready = "READY",
        Importing = "IMPORTING", Completed = "COMPLETED", Failed = "FAILED", Cancelled = "CANCELLED";
    public static string RowStatus(byte value) => value switch
    {
        0 => "PENDING", 1 => "VALID", 2 => "DUPLICATE_FILE", 3 => "ALREADY_EXISTS",
        4 => "INVALID", 5 => "IMPORTED", _ => throw new ArgumentOutOfRangeException(nameof(value))
    };
}

public partial class ErrorMessagesCode
{
    public static class AttendanceImport
    {
        public const string InvalidFile = "ATTENDANCE_IMPORT_INVALID_FILE";
        public const string TooLarge = "ATTENDANCE_IMPORT_FILE_TOO_LARGE";
        public const string StatusBusy = "ATTENDANCE_IMPORT_STATUS_BUSY";
        public const string InvalidPage = "ATTENDANCE_IMPORT_INVALID_PAGE";
        public const string NotFound = "ATTENDANCE_IMPORT_NOT_FOUND";
        public const string Conflict = "ATTENDANCE_IMPORT_STATE_CONFLICT";
        public const string ParserRequired = "ATTENDANCE_IMPORT_PARSER_NOT_CONFIGURED";
        public const string ImportSchemaRequired = "ATTENDANCE_IMPORT_SCHEMA_MIGRATION_REQUIRED";
        public const string SchemaRequired = "ATTENDANCE_IMPORT_RAW_SCHEMA_NOT_VERIFIED";
        public const string InvalidRow = "ATTENDANCE_IMPORT_INVALID_ROW";
        public const string LineTooLong = "ATTENDANCE_IMPORT_LINE_TOO_LONG";
        public const string MappingRequired = "ATTENDANCE_IMPORT_EMPLOYEE_MAPPING_REQUIRED";
        public const string PartitionRequired = "ATTENDANCE_IMPORT_PARTITION_REQUIRED";
        public const string ProcessingFailed = "ATTENDANCE_IMPORT_PROCESSING_FAILED";
        public const string LeaseLost = "ATTENDANCE_IMPORT_LEASE_LOST";
    }
}
