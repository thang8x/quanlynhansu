using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace HrmsApi.Dto.Notifications;

public sealed class NotificationEmailOptions
{
    public bool Enabled { get; set; } // Deliberately false, including development.
    public int LockSeconds { get; set; } = 120;
    public int TimeoutSeconds { get; set; } = 30;
    public int WorkerPollSeconds { get; set; } = 10;
    public string ScheduleBaseUrl { get; set; } = "";
    public string[] AllowedLinkHosts { get; set; } = [];
    public string[] AllowedTestRecipients { get; set; } = [];
}
public sealed class EmailConfig
{
    public long Id { get; set; }
    public string Provider { get; set; } = "GMAIL_SMTP";
    public string? SenderEmail { get; set; }
    public string? SenderName { get; set; }
    public string? SmtpHost { get; set; }
    public int? SmtpPort { get; set; }
    public bool UseStartTls { get; set; }
    public int BatchSize { get; set; }
    public int MaxRetry { get; set; }
    public int DelayBetweenMessagesMs { get; set; }
    public bool IsEnabled { get; set; }
    [JsonIgnore] public string? SecretReference { get; set; }
    public byte[] RowVersion { get; set; } = [];
}
public sealed class EmailConfigInput
{
    [Required,MaxLength(256)] public string SenderEmail { get; set; } = "";
    [MaxLength(200)] public string? SenderName { get; set; }
    [Range(1,1000)] public int BatchSize { get; set; } = 20;
    [Range(0,20)] public int MaxRetry { get; set; } = 3;
    [Range(0,60000)] public int DelayBetweenMessagesMs { get; set; } = 1000;
    public bool IsEnabled { get; set; }
    // Null only when inserting the first config; subsequent edits require this token.
    public byte[]? ExpectedRowVersion { get; set; }
}
public sealed class ThongBaoCauHinh
{
    public long Id { get; set; }
    public string MaKenh { get; set; } = "";
    public string Provider { get; set; } = "";
    public string? TenHienThi { get; set; }
    public string? SenderEmail { get; set; }
    public string? SenderName { get; set; }
    public string? SmtpHost { get; set; }
    public int? SmtpPort { get; set; }
    public bool UseStartTls { get; set; }
    public string? SecretReference { get; set; }
    public int BatchSize { get; set; }
    public int MaxRetry { get; set; }
    public int DelayBetweenMessagesMs { get; set; }
    public bool IsEnabled { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public byte[] RowVersion { get; set; } = [];
}
public sealed class ThongBaoCauHinhInput
{
    [Required,MaxLength(20)] public string MaKenh { get; set; } = "";
    [Required,MaxLength(50)] public string Provider { get; set; } = "";
    [MaxLength(200)] public string? TenHienThi { get; set; }
    [EmailAddress,MaxLength(256)] public string? SenderEmail { get; set; }
    [MaxLength(200)] public string? SenderName { get; set; }
    [MaxLength(255)] public string? SmtpHost { get; set; }
    [Range(1,65535)] public int? SmtpPort { get; set; }
    public bool UseStartTls { get; set; } = true;
    [MaxLength(300)] public string? SecretReference { get; set; }
    [Range(1,1000)] public int BatchSize { get; set; } = 20;
    [Range(0,20)] public int MaxRetry { get; set; } = 3;
    [Range(0,int.MaxValue)] public int DelayBetweenMessagesMs { get; set; } = 1000;
    public bool IsEnabled { get; set; }
    public byte[]? ExpectedRowVersion { get; set; }
}
public sealed class NotificationTemplate
{
    public long Id { get; set; }
    public string MaMau { get; set; } = "";
    public string MaKenh { get; set; } = "EMAIL";
    public string TenMau { get; set; } = "";
    public string? TieuDe { get; set; }
    public string NoiDung { get; set; } = "";
    public int PhienBan { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
public sealed class TemplateInput
{
    [Required,MaxLength(80)] public string MaMau { get; set; } = "";
    [Required,MaxLength(200)] public string TenMau { get; set; } = "";
    [Required,MaxLength(300)] public string TieuDe { get; set; } = "";
    [Required,MaxLength(100000)] public string NoiDung { get; set; } = "";
}
public sealed class PreviewInput
{
    [Range(1,long.MaxValue)] public long MauId { get; set; }
    [Required] public Dictionary<string,string> Variables { get; set; } = [];
}
public sealed class TestEmailInput
{
    [Required,EmailAddress,MaxLength(320)] public string To { get; set; } = "";
    [Required,MaxLength(100)] public string RequestId { get; set; } = "";
}
public sealed class ReasonInput { [Required,MaxLength(1800)] public string Reason { get; set; } = ""; }
public sealed class ResolveInput
{
    [Required,RegularExpression("^(SENT|FAILED)$")] public string Resolution { get; set; } = "";
    [Required,MaxLength(1800)] public string Reason { get; set; } = "";
    [MaxLength(300)] public string? ProviderMessageId { get; set; }
}
public sealed class NotificationFilter
{
    [MaxLength(20)] public string? TrangThai { get; set; }
    [MaxLength(20)] public string? MaKenh { get; set; }
    [MaxLength(100)] public string? MaNhanVien { get; set; }
    [Range(1,long.MaxValue)] public long? DotGuiId { get; set; }
    [Range(1,int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1,200)] public int PageSize { get; set; } = 50;
}
public sealed class OutboxItem
{
    public long Id { get; set; }
    public long? DotGuiId { get; set; }
    public long? MauId { get; set; }
    public string? MaNhanVien { get; set; }
    public string MaKenh { get; set; } = "";
    public string DiaChiNguoiNhan { get; set; } = "";
    public string? TenNguoiNhan { get; set; }
    public string? TieuDe { get; set; }
    // Content snapshots are worker/internal data, never exposed by the list API.
    [JsonIgnore] public string? NoiDung { get; set; }
    [JsonIgnore] public string? PayloadJson { get; set; }
    public string? LoaiNghiepVu { get; set; }
    public string? MaThamChieu { get; set; }
    public string? PhienBanNghiepVu { get; set; }
    public string TrangThai { get; set; } = "";
    public int SoLanThu { get; set; }
    public int MaxRetry { get; set; }
    public DateTime ThoiGianGuiTiep { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? SentAt { get; set; }
    public string? LastErrorCode { get; set; }
    public string? LastErrorMessage { get; set; }
    [JsonIgnore] public long TotalRows { get; set; }
    [JsonIgnore] public string? LockedBy { get; set; }
    [JsonIgnore] public DateTime? LockedUntil { get; set; }
}
public sealed class NotificationHistory
{
    public long Id { get; set; }
    public long OutboxId { get; set; }
    public int LanThu { get; set; }
    public string TrangThai { get; set; } = "";
    public string? Provider { get; set; }
    public string? ProviderMessageId { get; set; }
    public string? ErrorCode { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? FinishedAt { get; set; }
    public int? DurationMs { get; set; }
}
public sealed class BatchStatistics
{
    public long DotGuiId { get; set; }
    public string MaDotGui { get; set; } = "";
    public string TrangThaiDotGui { get; set; } = "";
    public int TongNguoiNhan { get; set; }
    public int ChoGui { get; set; }
    public int DangGui { get; set; }
    public int DaGui { get; set; }
    public int ThatBai { get; set; }
    public int ChuaXacDinh { get; set; }
    public int DaHuy { get; set; }
}
public sealed record NotificationPage(int Page, int PageSize, long TotalRecords, IReadOnlyList<OutboxItem> Items);
public sealed record NotificationScope(bool Global, string? Department = null, string? Employee = null);
public sealed record RenderedEmail(string Subject,string Html);
public sealed record EmailSendRequest(string To,string Subject,string HtmlBody,string MessageId,EmailConfig Config);
public sealed record EmailSendResult(string MessageId);
public sealed record NotificationCompletion(long OutboxId,string WorkerId,int ExpectedAttempt,string Result,
    string? ProviderMessageId = null,string? ErrorCode = null,string? ErrorMessage = null,int RetryDelaySeconds = 60,int DurationMs = 0);
public sealed record EnqueueNotification(string? Employee,string Recipient,string? RecipientName,string Subject,string Html,
    string BusinessType,string? Reference,string? Version,string Key,int MaxRetry,long? BatchId = null,long? TemplateId = null,string? PayloadJson = null);
