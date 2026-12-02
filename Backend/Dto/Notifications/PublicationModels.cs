using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.Notifications;

public sealed class PublicationInput
{
    [Required,StringLength(2,MinimumLength=2)] public string MaBoPhan { get; set; } = "";
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; } // Inclusive business dates, at most 31 days.
    [Range(1,long.MaxValue)] public long MauId { get; set; }
    [Required,RegularExpression("^[A-Za-z0-9_-]{8,100}$")] public string RequestId { get; set; } = "";
}
public class PublicationResult
{
    public long PublicationId { get; set; }
    public long VersionId { get; set; }
    public int PhienBan { get; set; }
    public long DotGuiId { get; set; }
    public long MauId { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string MaBoPhan { get; set; } = "";
    public int SoThongBao { get; set; }
    public int SoBoQua { get; set; }
    public bool Replay { get; set; }
}
public sealed class PublicationRecipient
{
    public string MaNhanVien { get; set; } = "";
    public string HoTen { get; set; } = "";
    public string? Email { get; set; }
}
public sealed class PublicationDraft:PublicationResult
{
    public string TenBoPhan { get; set; } = "";
    public string SubjectTemplate { get; set; } = "";
    public string HtmlTemplate { get; set; } = "";
    public List<PublicationRecipient> Recipients { get; set; } = [];
}
public sealed class PublishedSchedule
{
    public long Id { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string MaCa { get; set; } = "";
    public DateTime NgayLamViec { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
}
public sealed record PublicationMetadata(long PublicationId,long VersionId,int PhienBan,DateTime TuNgay,DateTime DenNgay,string MaBoPhan);
public sealed record PublishedView(PublicationMetadata Publication,IReadOnlyList<PublishedSchedule> Schedules);
public sealed record PublicationEmail(string MaNhanVien,string Recipient,string RecipientName,string Subject,string Html,string Key);
public sealed record PublicationSkip(string MaNhanVien,string Code);
