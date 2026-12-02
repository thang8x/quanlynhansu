namespace HrmsApi.Constants;

public static class DatabaseDefaults
{
    public const string CommandTimeoutKey = "Database:CommandTimeoutSeconds";
    public const string ConnectionTimeoutKey = "Database:ConnectionTimeoutSeconds";
    public const int CommandTimeoutSeconds = 120;
    public const int ConnectionTimeoutSeconds = 60;
    public const int MaxParametersPerCommand = 2100;
}
