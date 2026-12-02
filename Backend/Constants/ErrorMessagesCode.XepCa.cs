namespace HrmsApi.Constants;

public partial class ErrorMessagesCode
{
    public static class XepCa
    {
        public const string InvalidWorkType = "LoaiHinhLamViec khong hop le";
        public const string InvalidDateRange = "Khoang ngay khong hop le";
        public const string InvalidWeekStart = "Ngay bat dau tuan khong hop le";
        public const string InvalidMonth = "Nam hoac thang khong hop le";
        public const string InvalidStatus = "TrangThai khong hop le";
        public const string InvalidInput = "Du lieu xep ca khong hop le";
        public const string Forbidden = "Khong co quyen thuc hien thao tac";
        public const string ConfigurationRequired = "XEPCA_CONFIGURATION_REQUIRED";
        public const string Duplicate = "Nhan vien da co lich trong ngay";
        public const string DepartmentNotFound = "Bo phan khong ton tai";
        public const string TemplateNotFound = "Mau lich khong ton tai";
        public const string ShiftNotFound = "Ca lam viec khong ton tai";
        public const string RotationPrefix = "XEPCA_ROTATION_";
        public const string RotationDuplicateDemand = "XEPCA_ROTATION_DUPLICATE_DEMAND";
        public const string RotationFixedShiftWithoutDemand = "XEPCA_ROTATION_FIXED_SHIFT_WITHOUT_DEMAND";
        public const string RotationInvalidDemand = "XEPCA_ROTATION_INVALID_DEMAND";
        public const string RotationInvalidFixedShift = "XEPCA_ROTATION_INVALID_FIXED_SHIFT";
        public const string RotationInvalidShiftTime = "XEPCA_ROTATION_INVALID_SHIFT_TIME";
        public const string RotationCurrentWeek = "XEPCA_ROTATION_CURRENT_WEEK";
        public const string RotationPastWeek = "XEPCA_ROTATION_PAST_WEEK";
        public const string RotationInvalidWeek = "XEPCA_ROTATION_INVALID_WEEK";
        public const string RotationNoEmployees = "XEPCA_ROTATION_NO_EMPLOYEES";
        public const string RotationOverlappingFixedShifts = "XEPCA_ROTATION_OVERLAPPING_FIXED_SHIFTS";
        public const string RotationSaveFailed = "XEPCA_ROTATION_SAVE_FAILED";
        public const string RotationWeekHasSchedules = "XEPCA_ROTATION_WEEK_HAS_SCHEDULES";
        public const string SwapEmployeeOff = "XEPCA_SWAP_EMPLOYEE_OFF";
        public const string SwapSameDateAndShift = "XEPCA_SWAP_SAME_DATE_AND_SHIFT";
        public const string SwapSameEmployee = "XEPCA_SWAP_SAME_EMPLOYEE";
        public const string SwapScheduleCancelled = "XEPCA_SWAP_SCHEDULE_CANCELLED";
        public const string SwapScheduleConflict = "XEPCA_SWAP_SCHEDULE_CONFLICT";
        public const string SwapScheduleNotFound = "XEPCA_SWAP_SCHEDULE_NOT_FOUND";
        public const string SwapUpdateFailed = "XEPCA_SWAP_UPDATE_FAILED";
        public const string InternalError = "INTERNAL_ERROR";
    }
}



