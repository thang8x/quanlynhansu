namespace HrmsApi.Constants;

public static class DoiCaConstants
{
    public const string Source = "S";
    public const string Completed = "2";
    public const string Cancelled = "5";
    public const string Assigned = "2";
    public const string Confirmed = "3";
    public const string LockedStatus = "4";
    public const string Night = "N";
    public const string Off = "O";
    public const string Leave = "P";
    public const string LeaveDepartment = "-1";
    public const int MinimumWorkDays = 6;
    public const string SameAssignment = "SWAP_SAME_ASSIGNMENT";
    public const string SameEmployee = "SWAP_SAME_EMPLOYEE";
    public const string CancelledShift = "SWAP_CANCELLED_SHIFT";
    public const string SameDateSameShift = "SWAP_SAME_DATE_SAME_SHIFT";
    public const string HalfShift = "SWAP_HALF_SHIFT";
    public const string LeaveConflict = "SWAP_LEAVE_CONFLICT";
    public const string ShiftOverlap = "SWAP_SHIFT_OVERLAP";
    public const string MinWorkDays = "SWAP_MIN_WORK_DAYS";
    public const string StaffingViolation = "SWAP_STAFFING_VIOLATION";
    public const string NotFound = "SWAP_NOT_FOUND";
    public const string ConcurrentModification = "SWAP_CONCURRENT_MODIFICATION";
    public const string ReplacementUnsupported = "SWAP_REPLACEMENT_UNSUPPORTED";
    public const string InvalidSchedule = "SWAP_INVALID_SCHEDULE";
    public const string ConfigurationRequired = "SWAP_CONFIGURATION_REQUIRED";
    public const string UpdateFailed = "SWAP_UPDATE_FAILED";
}
