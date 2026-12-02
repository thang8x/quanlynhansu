namespace HrmsApi.Constants;

public static class NotificationConstants
{
    public const string Section = "Notification:Email";
    public const string Email = "EMAIL";
    public const string Provider = "GMAIL_SMTP";
    public const string View = "NOTIFICATION_VIEW";
    public const string Config = "NOTIFICATION_CONFIG";
    public const string Retry = "NOTIFICATION_RETRY";
    public const string Send = "NOTIFICATION_SEND";
    public const string Template = "NOTIFICATION_TEMPLATE_EDIT";
    public const string Global = "NOTIFICATION_ALL_DEPARTMENTS";
    public const string Validation = "VALIDATION_ERROR";
    public const string NotFound = "NOT_FOUND";
    public const string Forbidden = "FORBIDDEN";
    public const string Conflict = "CONFLICT";
    public const string Unavailable = "PROVIDER_UNAVAILABLE";
    public const int MaxRequestBytes = 1_048_576;
    public const int MaxPublicationRecipients = 1000;
    public const int MaxPublicationBytes = 8 * 1024 * 1024;
    public const int MaxHtml = 100_000;
    public static readonly string[] Permissions = [View, Config, Retry, Send, Template];
    public static readonly string[] States = ["PENDING", "PROCESSING", "SENT", "FAILED", "UNKNOWN", "CANCELLED"];
}
