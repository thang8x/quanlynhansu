namespace HrmsApi.Constants;

/// <summary>Business error codes. Values are part of the public API contract.</summary>
public partial class ErrorMessagesCode
{
    public static class BoPhan
    {
        public const string NotFound = "BO_PHAN_NOT_FOUND";
        public const string Duplicate = "DUPLICATE_BO_PHAN";
    }

    public static class ChucVu
    {
        public const string NotFound = "CHUC_VU_NOT_FOUND";
        public const string Duplicate = "DUPLICATE_CHUC_VU";
    }

    public static class Common
    {
        public const string DeleteConflict = "DELETE_CONFLICT";
        public const string InternalError = "INTERNAL_ERROR";
        public const string InvalidApprover = "INVALID_APPROVER";
        public const string InvalidCurrentUser = "INVALID_CURRENT_USER";
        public const string InvalidInput = "INVALID_INPUT";
        public const string InvalidMasterCode = "INVALID_MASTER_CODE";
        public const string ReferenceConflict = "REFERENCE_CONFLICT";
        public const string ValidationFailed = "VALIDATION_FAILED";
    }

    public static class DanhMucPhuCap
    {
        public const string Duplicate = "DUPLICATE_PHU_CAP";
        public const string NotFound = "PHU_CAP_NOT_FOUND";
    }

    public static class CauHinhPhuCapChucVu
    {
        public const string Duplicate = "DUPLICATE_CAU_HINH_PHU_CAP";
        public const string NotFound = "CAU_HINH_PHU_CAP_NOT_FOUND";
    }

    public static class HopDongLaoDong
    {
        public const string NumberExhausted = "HOPDONG_NUMBER_EXHAUSTED";
        public const string CodeExhausted = "HOPDONG_CODE_EXHAUSTED";
        public const string ConfigurationRequired = "HOPDONG_CONFIGURATION_REQUIRED";
        public const string CreateFailed = "HOPDONG_CREATE_FAILED";
        public const string Duplicate = "HOPDONG_DUPLICATE";
        public const string EmployeeNotFound = "HOPDONG_EMPLOYEE_NOT_FOUND";
        public const string InvalidAllowance = "HOPDONG_INVALID_ALLOWANCE";
        public const string InvalidContractType = "HOPDONG_INVALID_CONTRACT_TYPE";
        public const string InvalidDate = "HOPDONG_INVALID_DATE";
        public const string InvalidSalary = "HOPDONG_INVALID_SALARY";
        public const string InvalidStatus = "HOPDONG_INVALID_STATUS";
        public const string InvalidTransition = "HOPDONG_INVALID_TRANSITION";
        public const string NotFound = "HOPDONG_NOT_FOUND";
        public const string PhuCapCreateFailed = "HOPDONG_PHUCAP_CREATE_FAILED";
        public const string StatusUpdateFailed = "HOPDONG_STATUS_UPDATE_FAILED";
    }

    public static class MasterCodeErrors
    {
        public const string Duplicate = "DUPLICATE_MASTER_CODE";
        public const string NotFound = "MASTER_CODE_NOT_FOUND";
    }

    public static class NhanVien
    {
        public const string AlreadyCreated = "EMPLOYEE_ALREADY_CREATED";
        public const string CreateFailed = "EMPLOYEE_CREATE_FAILED";
        public const string JobAlreadyExists = "EMPLOYEE_JOB_ALREADY_EXISTS";
        public const string JobCreateFailed = "EMPLOYEE_JOB_CREATE_FAILED";
        public const string ManagerInvalid = "EMPLOYEE_MANAGER_INVALID";
        public const string RequiredFieldsMissing = "EMPLOYEE_REQUIRED_FIELDS_MISSING";
        public const string CodeExhausted = "NHAN_VIEN_CODE_EXHAUSTED";
        public const string NotFound = "NHAN_VIEN_NOT_FOUND";
    }

    public static class TiepNhan
    {
        public const string EmployeeCodeRequired = "TIEPNHAN_EMPLOYEE_CODE_REQUIRED";
        public const string InvalidStatus = "TIEPNHAN_INVALID_STATUS";
        public const string NotFound = "TIEPNHAN_NOT_FOUND";
    }

    public static class TuyenDung
    {
        public const string Conflict = "TUYENDUNG_CONFLICT";
        public const string DeleteNotAllowed = "TUYENDUNG_DELETE_NOT_ALLOWED";
        public const string InvalidCategory = "TUYENDUNG_INVALID_CATEGORY";
        public const string InvalidInput = "TUYENDUNG_INVALID_INPUT";
        public const string InvalidStatus = "TUYENDUNG_INVALID_STATUS";
        public const string InvalidUser = "TUYENDUNG_INVALID_USER";
        public const string NotFound = "TUYENDUNG_NOT_FOUND";
        public const string NotFoundOrLocked = "TUYENDUNG_NOT_FOUND_OR_LOCKED";
        public const string NotReady = "TUYENDUNG_NOT_READY";
    }
}
