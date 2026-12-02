using HrmsApi.Constants;

namespace HrmsApi.Dto.DongBoChamCong;

public sealed class AttendanceImportV2Options
{
    public bool WorkerEnabled { get; set; } = true;
    public string StorageRoot { get; set; } = "App_Data/attendance-imports";
    public long MaxFileBytes { get; set; } = 512L * 1024 * 1024;
    public int MaxLineChars { get; set; } = 2000;
    public int BatchSize { get; set; } = 10000;
    public int MaxPageSize { get; set; } = 100;
    public int PollSeconds { get; set; } = 5;
    public int CommandTimeoutSeconds { get; set; } = 120;
    public int StatusTimeoutSeconds { get; set; } = 5;
    public int StatusLockTimeoutMilliseconds { get; set; } = 1000;
    public int StatusPollIntervalSeconds { get; set; } = 3;
    public int MaxAttempts { get; set; } = 5;
    public int RetentionDays { get; set; } = 30;
    // Enable only after reviewing actual DDL, CHECK constraints and business key.
    public bool RawSchemaVerified { get; set; }
    public string Source { get; set; } = "";
    public string SourceEvent { get; set; } = "";
}

public sealed class ImportJobDto
{
    public long JobId { get; set; }
    public string Status { get; set; } = "";
    public string FileName { get; set; } = "";
    public long TotalLines { get; set; }
    public long Valid { get; set; }
    public long DuplicateInFile { get; set; }
    public long AlreadyExists { get; set; }
    public long Invalid { get; set; }
    public long Imported { get; set; }
    public long LastProcessedLine { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? ErrorMessage { get; set; }
    public string Phase => Status switch
    {
        AttendanceImportV2Constants.Ready => "PREVIEW_READY",
        AttendanceImportV2Constants.Processing => "PARSING",
        _ => Status
    };
    public decimal ProgressPercent => Status switch
    {
        AttendanceImportV2Constants.Ready or AttendanceImportV2Constants.Completed => 100,
        AttendanceImportV2Constants.Importing when Imported + AlreadyExists + Valid > 0 =>
            Math.Round(100m * (Imported + AlreadyExists) / (Imported + AlreadyExists + Valid), 2),
        _ => 0 // File line count is unknown until the streaming scan finishes.
    };
}

// Internal model is never returned by a controller.
public sealed class AttendanceImportJob
{
    public ImportJobDto Info { get; set; } = new();
    public string StorageKey { get; set; } = "";
    public string ParserId { get; set; } = "";
    public string CreatedBy { get; set; } = "";
    public int AttemptCount { get; set; }
    public string Source { get; set; } = "";
    public string SourceEvent { get; set; } = "";
}

public sealed class AttendancePreviewV2Dto
{
    public long Id { get; set; }
    public long LineNumber { get; set; }
    public string? EmployeeCode { get; set; }
    public DateTime? PunchTime { get; set; }
    public string? MachineCode { get; set; }
    public string Status { get; set; } = "";
    public string? ErrorMessage { get; set; }
}

public sealed record AttendanceImportPage(IReadOnlyList<AttendancePreviewV2Dto> Items, int Page, int PageSize, long TotalRecords);
public sealed record StoredAttendanceFile(string Key, string Name, long Size, string Hash);
public sealed record AttendanceDatRow(long LineNumber, string? UserId, int? DeviceId, DateTime? PunchTime,
    string? EventCode, string? Raw, string? ErrorMessage = null, string? ExpectedEmployee = null);

public sealed class AttendanceImportException(int statusCode, string code) : Exception(code)
{
    public int StatusCode { get; } = statusCode;
}
