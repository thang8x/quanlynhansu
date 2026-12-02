using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;

namespace HrmsApi.Services.Notifications;

public interface IEmailProvider {Task<EmailSendResult> SendAsync(EmailSendRequest request,CancellationToken ct);}
public sealed class EmailDeliveryException(string result,string code):Exception(code)
{
    public string Result {get;}=result;
    public string Code {get;}=code;
}
public sealed class GmailSmtpProvider(IConfiguration configuration,IOptionsMonitor<NotificationEmailOptions> options):IEmailProvider
{
    public static string DisconnectOutcome(bool sending)=>sending?"UNKNOWN":"RETRY";
    public static string RejectionOutcome(int status)=>status is >=400 and <500?"RETRY":"FAILED";
    public async Task<EmailSendResult> SendAsync(EmailSendRequest request,CancellationToken ct)
    {
        var o=options.CurrentValue;NotificationSecurity.RuntimeOptions(o);
        if(!o.Enabled||!request.Config.IsEnabled)throw new EmailDeliveryException("FAILED","EMAIL_DISABLED");
        var secretKey=string.IsNullOrWhiteSpace(request.Config.SecretReference)
            ?NotificationConstants.Section+":AppPassword":request.Config.SecretReference.Replace("__",":",StringComparison.Ordinal);
        var password=configuration[secretKey];
        if(request.Config.Provider!=NotificationConstants.Provider || request.Config.SmtpHost!="smtp.gmail.com" || request.Config.SmtpPort!=587 || !request.Config.UseStartTls || string.IsNullOrWhiteSpace(password)||!NotificationSecurity.Mailbox(request.Config.SenderEmail))throw new EmailDeliveryException("FAILED","SMTP_CONFIGURATION");
        if(!NotificationSecurity.Mailbox(request.To))throw new EmailDeliveryException("FAILED","INVALID_RECIPIENT");
        using var deadline=CancellationTokenSource.CreateLinkedTokenSource(ct);deadline.CancelAfter(TimeSpan.FromSeconds(o.TimeoutSeconds));
        using var client=new SmtpClient {Timeout=o.TimeoutSeconds*1000};
        using var message=new MimeMessage();message.From.Add(new MailboxAddress(request.Config.SenderName??"HRMS",request.Config.SenderEmail!));
        message.To.Add(MailboxAddress.Parse(request.To));message.Subject=request.Subject;message.Body=new TextPart("html") {Text=request.HtmlBody};message.MessageId=request.MessageId;
        bool sending=false;
        try
        {
            await client.ConnectAsync("smtp.gmail.com",587,SecureSocketOptions.StartTls,deadline.Token);
            await client.AuthenticateAsync(request.Config.SenderEmail!,password,deadline.Token);
            sending=true;
            await client.SendAsync(message,deadline.Token);
        }
        catch(MailKit.Security.AuthenticationException){throw new EmailDeliveryException("FAILED","SMTP_AUTHENTICATION");}
        catch(SmtpCommandException ex){throw new EmailDeliveryException(RejectionOutcome((int)ex.StatusCode),"SMTP_REJECTED_"+(int)ex.StatusCode);}
        catch(SslHandshakeException){throw new EmailDeliveryException("FAILED","SMTP_TLS");}
        catch(Exception ex) when(ex is IOException or System.Net.Sockets.SocketException or SmtpProtocolException or OperationCanceledException)
        {throw new EmailDeliveryException(DisconnectOutcome(sending),sending?"SMTP_OUTCOME_UNKNOWN":"SMTP_CONNECT_FAILED");}
        // Failure during QUIT must not downgrade a known successful DATA response.
        try{await client.DisconnectAsync(true,deadline.Token);}catch(Exception){}
        return new(message.MessageId);
    }
}
