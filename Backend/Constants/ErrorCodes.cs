namespace HrmsApi.Constants;

public partial class ErrorMessagesCode
{
    // ============================================================
    // SYSTEM
    // ============================================================

    public static class System
    {
        public const string UnexpectedError = "SYS_001";
        public const string DatabaseError = "SYS_002";
        public const string DatabaseConnectionFailed = "SYS_003";
        public const string RequestTimeout = "SYS_004";
        public const string InvalidRequest = "SYS_005";
        public const string InvalidParameter = "SYS_006";
        public const string DataConversionError = "SYS_007";
        public const string ExternalServiceError = "SYS_008";
        public const string ConfigurationError = "SYS_009";
        public const string ServiceUnavailable = "SYS_010";
    }


    // ============================================================
    // AUTHENTICATION
    // ============================================================

    public static class Authentication
    {
        public const string InvalidCredentials = "AUTH_001";
        public const string AccountLocked = "AUTH_002";
        public const string AccountInactive = "AUTH_003";
        public const string InvalidToken = "AUTH_004";
        public const string TokenExpired = "AUTH_005";
        public const string InvalidRefreshToken = "AUTH_006";
        public const string RefreshTokenExpired = "AUTH_007";
        public const string AuthenticationRequired = "AUTH_008";
        public const string SessionExpired = "AUTH_009";
    }


    // ============================================================
    // AUTHORIZATION
    // ============================================================

    public static class Authorization
    {
        public const string AccessDenied = "AUTHZ_001";
        public const string PermissionDenied = "AUTHZ_002";
        public const string RolePermissionDenied = "AUTHZ_003";
        public const string RequiredPermissionDenied = "AUTHZ_004";
    }


    // ============================================================
    // COMMON VALIDATION
    // ============================================================

    public static class Validation
    {
        public const string Required = "VAL_001";
        public const string InvalidFormat = "VAL_002";
        public const string InvalidValue = "VAL_003";
        public const string InvalidDate = "VAL_004";
        public const string InvalidDateRange = "VAL_005";
        public const string InvalidNumber = "VAL_006";
        public const string InvalidLength = "VAL_007";
        public const string AlreadyExists = "VAL_008";
        public const string NotExists = "VAL_009";
        public const string InvalidStatus = "VAL_010";
        public const string FixedLength = "VAL_011";
        public const string MinLength = "VAL_012";
        public const string MaxLength = "VAL_013";
        public const string RangeLength = "VAL_014";


    }


    // ============================================================
    // EMPLOYEE - NHÂN VIÊN
    // ============================================================

    public static class Employee
    {
        // Data / Business
        public const string NotFound = "EMP_001";
        public const string CodeAlreadyExists = "EMP_002";
        public const string IdentityNumberAlreadyExists = "EMP_003";
        public const string EmailAlreadyExists = "EMP_004";
        public const string PhoneAlreadyExists = "EMP_005";
        public const string Inactive = "EMP_006";
        public const string AlreadyExists = "EMP_007";
        public const string CannotDelete = "EMP_008";
        public const string CannotUpdate = "EMP_009";
        public const string InvalidStatus = "EMP_010";

        // Validation
        public const string CodeRequired = "EMP_101";
        public const string CodeInvalid = "EMP_102";
        public const string FirstNameRequired = "EMP_103";
        public const string LastNameRequired = "EMP_104";
        public const string DateOfBirthInvalid = "EMP_105";
        public const string GenderInvalid = "EMP_106";
        public const string DepartmentRequired = "EMP_107";
        public const string PositionRequired = "EMP_108";
        public const string RecruitmentDateInvalid = "EMP_109";
        public const string IdentityNumberInvalid = "EMP_110";
        public const string EmailInvalid = "EMP_111";
        public const string PhoneInvalid = "EMP_112";
    }


    // ============================================================
    // CONTRACT - HỢP ĐỒNG
    // ============================================================

    public static class Contract
    {
        // Data / Business
        public const string NotFound = "CON_001";
        public const string NumberAlreadyExists = "CON_002";
        public const string ActiveContractAlreadyExists = "CON_003";
        public const string CannotDelete = "CON_004";
        public const string CannotUpdate = "CON_005";
        public const string Expired = "CON_006";
        public const string Inactive = "CON_007";
        public const string InvalidStatus = "CON_008";
        public const string ContractTypeNotFound = "CON_009";
        public const string EmployeeNotFound = "CON_010";

        // Validation
        public const string NumberRequired = "CON_101";
        public const string TypeRequired = "CON_102";
        public const string SigningDateRequired = "CON_103";
        public const string StartDateRequired = "CON_104";
        public const string EndDateInvalid = "CON_105";
        public const string SalaryInvalid = "CON_106";
        public const string StartDateAfterEndDate = "CON_107";
    }


    // ============================================================
    // DEPARTMENT - BỘ PHẬN
    // ============================================================

    public static class Department
    {
        public const string NotFound = "DEPT_001";
        public const string CodeAlreadyExists = "DEPT_002";
        public const string NameAlreadyExists = "DEPT_003";
        public const string Inactive = "DEPT_004";
        public const string CannotDelete = "DEPT_005";
        public const string InUse = "DEPT_006";
    }


    // ============================================================
    // POSITION - CHỨC VỤ
    // ============================================================

    public static class Position
    {
        public const string NotFound = "POS_001";
        public const string CodeAlreadyExists = "POS_002";
        public const string NameAlreadyExists = "POS_003";
        public const string Inactive = "POS_004";
        public const string CannotDelete = "POS_005";
        public const string InUse = "POS_006";
    }


    // ============================================================
    // SHIFT - CA LÀM VIỆC
    // ============================================================

    public static class Shift
    {
        public const string NotFound = "SHIFT_001";
        public const string CodeAlreadyExists = "SHIFT_002";
        public const string NameAlreadyExists = "SHIFT_003";
        public const string Inactive = "SHIFT_004";
        public const string CannotDelete = "SHIFT_005";
        public const string InUse = "SHIFT_006";
        public const string InvalidTime = "SHIFT_007";
        public const string StartTimeAfterEndTime = "SHIFT_008";
    }


    // ============================================================
    // ATTENDANCE - CHẤM CÔNG
    // ============================================================

    public static class Attendance
    {
        public const string NotFound = "ATT_001";
        public const string AlreadyExists = "ATT_002";
        public const string InvalidData = "ATT_003";
        public const string InvalidDate = "ATT_004";
        public const string EmployeeDataNotFound = "ATT_005";
        public const string PeriodLocked = "ATT_006";
        public const string PeriodFinalized = "ATT_007";
        public const string CannotModify = "ATT_008";
    }


    // ============================================================
    // SCHEDULE - XẾP CA
    // ============================================================

    public static class Schedule
    {
        public const string NotFound = "SCH_001";
        public const string AlreadyExists = "SCH_002";
        public const string EmployeeNotAssignedDepartment = "SCH_003";
        public const string EmployeeNotEligible = "SCH_004";
        public const string ShiftConflict = "SCH_005";
        public const string PeriodLocked = "SCH_006";
        public const string CannotModify = "SCH_007";
        public const string HodPermissionRequired = "SCH_008";
    }


    // ============================================================
    // LEAVE - PHÉP
    // ============================================================

    public static class Leave
    {
        public const string NotFound = "LEAVE_001";
        public const string AlreadyExists = "LEAVE_002";
        public const string InsufficientBalance = "LEAVE_003";
        public const string InvalidPeriod = "LEAVE_004";
        public const string CannotCancel = "LEAVE_005";
        public const string CannotApprove = "LEAVE_006";
        public const string AlreadyApproved = "LEAVE_007";
        public const string AlreadyRejected = "LEAVE_008";
    }


    // ============================================================
    // PAYROLL - TÍNH LƯƠNG
    // ============================================================

    public static class Payroll
    {
        public const string NotFound = "PAY_001";
        public const string PeriodAlreadyExists = "PAY_002";
        public const string PeriodLocked = "PAY_003";
        public const string PeriodFinalized = "PAY_004";
        public const string CannotRecalculate = "PAY_005";
        public const string EmployeeDataIncomplete = "PAY_006";
        public const string SalaryConfigurationNotFound = "PAY_007";
        public const string CalculationError = "PAY_008";
    }


    // ============================================================
    // OVERTIME - OT
    // ============================================================

    public static class Overtime
    {
        public const string NotFound = "OT_001";
        public const string AlreadyExists = "OT_002";
        public const string InvalidHours = "OT_003";
        public const string PeriodLocked = "OT_004";
        public const string AlreadyApproved = "OT_005";
        public const string CannotModify = "OT_006";
    }


    // ============================================================
    // INSURANCE - BHXH
    // ============================================================

    public static class Insurance
    {
        public const string NotFound = "INS_001";
        public const string NumberAlreadyExists = "INS_002";
        public const string ConfigurationNotFound = "INS_003";
        public const string InvalidPeriod = "INS_004";
        public const string PeriodLocked = "INS_005";
    }


    // ============================================================
    // TAX - THUẾ TNCN
    // ============================================================

    public static class Tax
    {
        public const string NotFound = "TAX_001";
        public const string CalculationError = "TAX_002";
        public const string InvalidPeriod = "TAX_003";
        public const string PeriodLocked = "TAX_004";
        public const string ConfigurationNotFound = "TAX_005";
    }


    // ============================================================
    // SERVICE CHARGE
    // ============================================================

    public static class ServiceCharge
    {
        public const string NotFound = "SC_001";
        public const string PeriodAlreadyExists = "SC_002";
        public const string InvalidAmount = "SC_003";
        public const string PeriodLocked = "SC_004";
        public const string ConfigurationNotFound = "SC_005";
    }


    // ============================================================
    // MASTER CODE
    // ============================================================

    public static class MasterCode
    {
        public const string NotFound = "MASTER_001";
        public const string AlreadyExists = "MASTER_002";
        public const string ValueAlreadyExists = "MASTER_003";
        public const string Inactive = "MASTER_004";
        public const string CannotDelete = "MASTER_005";
        public const string InUse = "MASTER_006";
        public const string InvalidCategory = "MASTER_007";
    }
}
