namespace HrmsApi.Constants;

public static class SqlErrorNumbers
{
    public const int DuplicateIndex = 2601;
    public const int DuplicateConstraint = 2627;
    public const int ReferenceConstraint = 547;
    public const int Deadlock = 1205;
    public const int QueryTimeout = -2;
    public const int StringTruncated = 2628;
    public const int LegacyStringTruncated = 8152;
    public const int EmployeeReferenceConflict = 50003;
    public const int MasterCodeDuplicate = 50010;
    public const int MasterCodeReferenceConflict = 50011;
    public const int BusinessRule = 51000;
    public const int DatabaseUnavailable = 4060;
    public const int AzureServiceError = 40197;
    public const int AzureServiceBusy = 40501;
    public const int AzureDatabaseUnavailable = 40613;
    public const int ResourceLimit = 10928;
    public const int ResourceLimitBusy = 10929;

    public static bool IsTransient(int number) => number is QueryTimeout or Deadlock or DatabaseUnavailable
        or AzureServiceError or AzureServiceBusy or AzureDatabaseUnavailable or ResourceLimit or ResourceLimitBusy;
}
