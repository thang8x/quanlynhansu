namespace HrmsApi.Constants;

public partial class ErrorMessagesCode
{
    /// <summary>Personnel decision error codes shared with frontend translations.</summary>
    public static class QuyetDinhNhanSu
    {
        public const string NotFound = "QDNS_NOT_FOUND";
        public const string Conflict = "QDNS_CONFLICT";
        public const string Locked = "QDNS_LOCKED";
        public const string InvalidTransition = "QDNS_TRANSITION";
        public const string Forbidden = "QDNS_FORBIDDEN";
        public const string InvalidReference = "QDNS_REFERENCE_INVALID";
        public const string DuplicateNumber = "QDNS_NUMBER_DUPLICATE";
        public const string AlreadyApplied = "QDNS_APPLIED";
        public const string InvalidInput = "QDNS_INVALID_INPUT";
        public const string DuplicateEmployee = "QDNS_DUPLICATE_EMPLOYEE";
        public const string DetailLimitExceeded = "QDNS_DETAIL_LIMIT_EXCEEDED";
        public const string InvalidEmployee = "QDNS_INVALID_EMPLOYEE";
        public const string InvalidAppointment = "QDNS_INVALID_APPOINTMENT";
        public const string InvalidSalary = "QDNS_INVALID_SALARY";
        public const string SalaryPeriodOverlap = "QDNS_SALARY_PERIOD_OVERLAP";
        public const string AppointmentDateDuplicate = "QDNS_APPOINTMENT_DATE_DUPLICATE";
        public const string InvalidFilter = "QDNS_INVALID_FILTER";
        public const string EmployeeRequired = "QDNS_EMPLOYEE_REQUIRED";
        public const string DetailsInvalid = "QDNS_DETAILS_INVALID";
        public const string InternalError = "QDNS_INTERNAL_ERROR";

        // Only public contract codes may be returned from business/SQL exceptions.
        public static bool IsKnown(string code) => code is
            NotFound or Conflict or Locked or InvalidTransition or Forbidden or InvalidReference or
            DuplicateNumber or AlreadyApplied or InvalidInput or DuplicateEmployee or DetailLimitExceeded or
            InvalidEmployee or InvalidAppointment or InvalidSalary or SalaryPeriodOverlap or
            AppointmentDateDuplicate or InvalidFilter or EmployeeRequired or DetailsInvalid or InternalError;
    }
}
