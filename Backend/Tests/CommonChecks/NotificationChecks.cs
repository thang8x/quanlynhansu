using System.Net;
using System.Net.Http.Json;
using System.Reflection;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Controllers.Notifications;
using HrmsApi.Dto.Notifications;
using HrmsApi.Infrastructure;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Notifications;
using HrmsApi.Services.Notifications;
using HrmsApi.Workers;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

public static class NotificationChecks
{
    public static async Task Run()
    {
        int passed=0;void Check(bool value,string name){if(!value)throw new Exception(name);passed++;Console.WriteLine("PASS "+name);}
        var renderer=new NotificationTemplateRenderer();var hosts=new[]{"hrms.example.invalid"};
        var safe=renderer.Render("Hi {{HoTenNhanVien}}","<p>{{HoTenNhanVien}}</p><a href=\"{{DuongDanLichCong}}\">Link</a>",
            new Dictionary<string,string>{["HoTenNhanVien"]="<img src=x onerror=alert(1)>",["DuongDanLichCong"]="https://hrms.example.invalid/schedule?a=1&b=2"},hosts);
        Check(!safe.Html.Contains("<img")&&safe.Html.Contains("&lt;"),"payload is HTML-encoded");
        void Reject(Action action,string name){try{action();throw new Exception("Expected rejection: "+name);}catch(BusinessException){Check(true,name);}}
        foreach(var html in new[]{"<script>alert(1)</script>","<p onclick=\"x\">x</p>","<a href=\"javascript:alert(1)\">x</a>","<a href=\"https://evil.invalid\">x</a>","<img src=\"http://hrms.example.invalid/a\" />","<a href=\"https://hrms.example.invalid@evil.invalid/\">x</a>","<!DOCTYPE x [<!ENTITY x SYSTEM 'file:///secret'>]><p>&x;</p>"})
            Reject(()=>NotificationTemplateRenderer.ValidateHtml(html,hosts),"unsafe template rejected "+html[..Math.Min(html.Length,35)]);
        Reject(()=>renderer.Render("{{Missing}}","<p>ok</p>",new Dictionary<string,string>(),hosts),"missing placeholders fail closed");
        Reject(()=>renderer.Render("{{X}}","<p>ok</p>",new Dictionary<string,string>{{"X","x\r\nBcc: victim"}},hosts),"subject header injection blocked");
        Reject(()=>renderer.Render("", "<p>x</p>",new Dictionary<string,string>(),hosts),"blank subjects rejected");
        Reject(()=>renderer.Render("Hello", "<p>x</p>",null!,hosts),"null variable map rejected");
        Check(NotificationSecurity.Mailbox("employee@example.invalid")&&!NotificationSecurity.Mailbox("a@example.invalid\r\nBcc:x")&&!NotificationSecurity.Mailbox("Name <a@example.invalid>"),"bare recipient validation");
        Check(NotificationSecurity.Idempotency("p","1","a")==NotificationSecurity.Idempotency("p","1","a")&&NotificationSecurity.Idempotency("p","1","a")!=NotificationSecurity.Idempotency("p","2","a"),"idempotency stable per publication/version/employee");
        Check(NotificationSecurity.Idempotency("p:a","b","c")!=NotificationSecurity.Idempotency("p","a:b","c"),"canonical hash avoids delimiter ambiguity");
        for(int i=1;i<25;i++)Check(NotificationSecurity.Backoff(i) is >=0 and <=86400,"retry delay within SQL limit "+i);
        Check(GmailSmtpProvider.DisconnectOutcome(false)=="RETRY"&&GmailSmtpProvider.DisconnectOutcome(true)=="UNKNOWN","disconnect before/after sending classified conservatively");
        Check(GmailSmtpProvider.RejectionOutcome(421)=="RETRY"&&GmailSmtpProvider.RejectionOutcome(550)=="FAILED","explicit SMTP rejection classification");
        var options=new NotifyOptions(new NotificationEmailOptions());var fake=new NotifyFake();var mail=new FakeNotificationProvider();
        var dispatcher=new NotificationDispatcher(fake.Repository,mail,options,NullLogger<NotificationDispatcher>.Instance);
        Check(await dispatcher.CycleAsync("worker",default)==0&&fake.Calls==0&&mail.Calls==0,"disabled feature performs no DB claims or SMTP calls");
        var realProvider=new GmailSmtpProvider(new ConfigurationBuilder().Build(),options);
        try{await realProvider.SendAsync(new("person@example.invalid","test","<p>x</p>","x@example.invalid",fake.Config),default);throw new Exception("disabled SMTP accepted");}
        catch(EmailDeliveryException ex){Check(ex.Code=="EMAIL_DISABLED","MailKit provider refuses network use when disabled");}
        options.Value.Enabled=true;fake.Config.IsEnabled=true;
        void Next(){fake.Queue.Enqueue(new(){Id=1,MaKenh="EMAIL",SoLanThu=2,MaxRetry=3,DiaChiNguoiNhan="person@example.invalid",TieuDe="Hi",NoiDung="<p>safe</p>",LockedUntil=DateTime.UtcNow.AddMinutes(3)});}
        Next();await dispatcher.CycleAsync("worker",default);
        Check(fake.LastCompletion is {Result:"SENT",ExpectedAttempt:2}&&mail.Calls==1,"fake SMTP success completes with exact attempt");
        mail.Error=new EmailDeliveryException("FAILED","SMTP_AUTHENTICATION");Next();await dispatcher.CycleAsync("worker",default);Check(fake.LastCompletion!.Result=="FAILED","permanent auth failure");
        mail.Error=new EmailDeliveryException("RETRY","CONNECT_FAILED");Next();await dispatcher.CycleAsync("worker",default);Check(fake.LastCompletion!.Result=="RETRY","known transient failure");
        mail.Error=new EmailDeliveryException("UNKNOWN","TIMEOUT_AFTER_DATA");Next();await dispatcher.CycleAsync("worker",default);Check(fake.LastCompletion!.Result=="UNKNOWN","ambiguous SMTP never auto-retries");
        mail.Error=new OperationCanceledException();Next();await dispatcher.CycleAsync("worker",default);Check(fake.LastCompletion!.Result=="UNKNOWN","shutdown during send records ambiguity with independent completion token");
        fake.Queue.Enqueue(new(){Id=2,MaKenh="EMAIL",LockedUntil=DateTime.UtcNow.AddSeconds(-1)});int before=mail.Calls;await dispatcher.CycleAsync("worker",default);Check(mail.Calls==before,"expired lease never starts SMTP");
        fake.Queue.Enqueue(new(){Id=3,MaKenh="ZALO",LockedUntil=DateTime.UtcNow.AddMinutes(3)});before=fake.Completions;
        try{await dispatcher.CycleAsync("worker",default);throw new Exception("unsupported channel accepted");}catch(InvalidOperationException){Check(fake.Completions==before,"incompatible channel does not mark Zalo FAILED");}
        options.Value.Enabled=false;fake=new NotifyFake();
        int beforeHttp=mail.Calls;
        var builder=WebApplication.CreateBuilder();builder.Configuration.AddInMemoryCollection(new Dictionary<string,string?>{{"Notification:Email:Enabled","false"}});builder.Logging.ClearProviders();builder.WebHost.UseUrls("http://127.0.0.1:0");
        builder.Services.AddHttpContextAccessor();builder.Services.AddHrmsNotifications(builder.Configuration);
        builder.Services.AddSingleton<INotificationRepository>(fake.Repository);
        builder.Services.AddSingleton<INotificationPublicationRepository>(DispatchProxy.Create<INotificationPublicationRepository,NotifyProxy>());
        builder.Services.AddSingleton<IUnitOfWorks>(new FakeUow());builder.Services.AddSingleton<IEmailProvider>(mail);
        builder.Services.AddControllers().AddApplicationPart(typeof(NotificationsController).Assembly);
        builder.Services.AddAuthentication("test").AddScheme<AuthenticationSchemeOptions,NotifyAuth>("test",_=>{});
        await using var app=builder.Build();app.UseAuthentication();app.UseRateLimiter();app.UseAuthorization();app.MapControllers();await app.StartAsync();
        using var client=new HttpClient {BaseAddress=new Uri(app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.Single())};
        Check((await client.GetAsync("/api/notifications")).StatusCode==HttpStatusCode.Unauthorized,"HTTP anonymous request denied");
        client.DefaultRequestHeaders.Add("X-Test-Role","5");
        Check((await client.GetAsync("/api/notifications")).IsSuccessStatusCode&&fake.LastScope is {Employee:"000001",Global:false},"employee list forcibly scoped to self");
        Check((await client.GetAsync("/api/notifications?maNhanVien=000002")).StatusCode==HttpStatusCode.Forbidden,"employee cannot select another employee");
        Check((await client.GetAsync("/api/notifications/999/history")).StatusCode==HttpStatusCode.NotFound,"outbox ID authorization protects history");
        Check((await client.GetAsync("/api/notifications/batches/1/stats")).StatusCode==HttpStatusCode.Forbidden,"employee cannot inspect department totals");
        Check((await client.PostAsJsonAsync("/api/notifications/1/retry",new{reason="test"})).StatusCode==HttpStatusCode.Forbidden,"retry permission enforced");
        Check((await client.GetAsync("/api/notifications/config")).StatusCode==HttpStatusCode.Forbidden,"channel config requires config permission");
        client.DefaultRequestHeaders.Remove("X-Test-Role");client.DefaultRequestHeaders.Add("X-Test-Role","4");
        Check((await client.GetAsync("/api/notifications")).IsSuccessStatusCode&&fake.LastScope is {Department:"01",Global:false},"HOD list scoped to token department");
        client.DefaultRequestHeaders.Remove("X-Test-Role");client.DefaultRequestHeaders.Add("X-Test-Role","0");
        var response=await client.GetAsync("/api/notifications/config/email");var json=await response.Content.ReadAsStringAsync();
        Check(response.IsSuccessStatusCode&&!json.Contains("AppPassword",StringComparison.OrdinalIgnoreCase)&&!json.Contains("SecretReference",StringComparison.OrdinalIgnoreCase),"config response contains no secret or secret reference");
        response=await client.GetAsync("/api/notifications/config?maKenh=ZALO");
        Check(response.IsSuccessStatusCode&&(await response.Content.ReadAsStringAsync()).Contains("ZALO"),"HTTP channel config list");
        response=await client.GetAsync("/api/notifications/config/1");
        Check(response.IsSuccessStatusCode&&(await response.Content.ReadAsStringAsync()).Contains("secretReference"),"HTTP channel config detail follows table schema");
        response=await client.PostAsJsonAsync("/api/notifications/config",new{maKenh="ZALO",provider="ZALO_API",tenHienThi="Zalo",batchSize=20,maxRetry=3,delayBetweenMessagesMs=1000,isEnabled=false});
        Check(response.StatusCode==HttpStatusCode.Created,"HTTP channel config create");
        response=await client.PutAsJsonAsync("/api/notifications/config/1",new{maKenh="ZALO",provider="ZALO_API",tenHienThi="Zalo updated",batchSize=25,maxRetry=4,delayBetweenMessagesMs=0,isEnabled=true,expectedRowVersion=Convert.ToBase64String(new byte[8])});
        Check(response.IsSuccessStatusCode,"HTTP channel config update");
        Check((await client.DeleteAsync("/api/notifications/config/1")).IsSuccessStatusCode,"HTTP channel config delete");
        response=await client.GetAsync("/api/notifications/templates/1");
        Check(response.IsSuccessStatusCode,"HTTP template detail");
        response=await client.PostAsJsonAsync("/api/notifications/templates",new{maMau="TEST",tenMau="Test",tieuDe="Subject",noiDung="<p>Body</p>"});
        Check(response.StatusCode==HttpStatusCode.Created,"HTTP template create");
        response=await client.PutAsJsonAsync("/api/notifications/templates/1",new{maMau="TEST",tenMau="Test updated",tieuDe="Subject",noiDung="<p>Body</p>"});
        Check(response.StatusCode==HttpStatusCode.Created,"HTTP template update creates a new version");
        Check((await client.DeleteAsync("/api/notifications/templates/1")).IsSuccessStatusCode,"HTTP template soft delete");
        Check((await client.GetAsync("/api/notifications?pageSize=201")).StatusCode==HttpStatusCode.BadRequest,"HTTP pagination bounded");
        response=await client.PostAsJsonAsync("/api/notifications/email/test",new{to="person@example.invalid",requestId="request-1"});
        Check(response.StatusCode==HttpStatusCode.ServiceUnavailable&&fake.Enqueued==0,"SMTP test disabled by default without enqueue");
        for(int i=0;i<3;i++)response=await client.PostAsJsonAsync("/api/notifications/email/test",new{to="person@example.invalid",requestId="request-"+i});
        Check((int)response.StatusCode==429,"SMTP test rate limit enforced");
        response=await client.PostAsJsonAsync("/api/notifications/preview",new{mauId=1,variables=new Dictionary<string,string>{{"Name","<script>"}}});
        Check(response.IsSuccessStatusCode,"preview uses stored template without sending");
        Check(mail.Calls==beforeHttp,"all HTTP tests use disabled feature/fake provider");
        await app.StopAsync();Console.WriteLine($"ALL {passed} NOTIFICATION UNIT/HTTP CHECKS PASSED");
    }
}
public sealed class NotifyOptions(NotificationEmailOptions value):IOptionsMonitor<NotificationEmailOptions>
{
    public NotificationEmailOptions Value=value;
    public NotificationEmailOptions CurrentValue=>Value;
    public NotificationEmailOptions Get(string? name)=>Value;
    public IDisposable? OnChange(Action<NotificationEmailOptions,string?> listener)=>null;
}
public sealed class FakeNotificationProvider:IEmailProvider
{
    public int Calls;public Exception? Error;public EmailSendRequest? LastRequest;
    public Task<EmailSendResult> SendAsync(EmailSendRequest request,CancellationToken ct){Calls++;LastRequest=request;if(Error is not null)throw Error;return Task.FromResult(new EmailSendResult(request.MessageId));}
}
public class NotifyProxy:DispatchProxy
{
    public Func<string,object?[],object?> Handler=(_,_)=>throw new NotSupportedException();
    protected override object? Invoke(MethodInfo? method,object?[]? args)=>Handler(method!.Name,args??[]);
}
public sealed class NotifyFake
{
    public int Calls,Completions,Enqueued;public NotificationScope? LastScope;public NotificationCompletion? LastCompletion;
    public Queue<OutboxItem> Queue=[];
    public EmailConfig Config=new(){Id=1,SenderEmail="sender@example.invalid",SmtpHost="smtp.gmail.com",SmtpPort=587,UseStartTls=true,BatchSize=1,IsEnabled=true,DelayBetweenMessagesMs=0,RowVersion=new byte[8]};
    public INotificationRepository Repository {get;}
    public NotifyFake()
    {
        Repository=DispatchProxy.Create<INotificationRepository,NotifyProxy>();
        ((NotifyProxy)(object)Repository).Handler=(name,a)=>
        {
            Calls++;
            switch(name)
            {
                case "ReadyAsync":return Task.FromResult(true);
                case "ConfigAsync":return Task.FromResult<EmailConfig?>(Config);
                                case "ChannelConfigsAsync":return Task.FromResult(new List<ThongBaoCauHinh>{ChannelConfig});
                                case "ChannelConfigAsync":return Task.FromResult<ThongBaoCauHinh?>(ChannelConfig);
                                case "CreateChannelConfigAsync":case "UpdateChannelConfigAsync":return Task.FromResult(ChannelConfig);
                                case "DeleteChannelConfigAsync":return Task.CompletedTask;
                                case "TemplatesAsync":return Task.FromResult(new List<NotificationTemplate>());
                                case "SaveTemplateAsync":case "UpdateTemplateAsync":return Task.FromResult(new NotificationTemplate{Id=1,MaMau="TEST",IsActive=true});
                                case "DeleteTemplateAsync":return Task.CompletedTask;
                case "ClaimAsync":return Task.FromResult(Queue.Count>0?new List<OutboxItem>{Queue.Dequeue()}:[]);
                case "CompleteAsync":Completions++;LastCompletion=(NotificationCompletion)a[0]!;return Task.CompletedTask;
                case "RecoverAsync":case "RetryAsync":case "CancelAsync":case "ResolveAsync":return Task.CompletedTask;
                case "ListAsync":LastScope=(NotificationScope)a[1]!;return Task.FromResult(new NotificationPage(1,50,0,[]));
                case "AccessAsync":return Task.FromResult((long?)a[0]==1||(long?)a[1]==1);
                case "HistoryAsync":return Task.FromResult(new List<NotificationHistory>());
                case "StatisticsAsync":return Task.FromResult<BatchStatistics?>(new(){DotGuiId=1});
                case "TemplateAsync":return Task.FromResult<NotificationTemplate?>(new(){Id=1,MaMau="TEST",IsActive=true,TieuDe="Hi {{Name}}",NoiDung="<p>{{Name}}</p>"});
                case "EnqueueAsync":Enqueued++;return Task.FromResult(1L);
                default:throw new Exception(name);
            }
        };
    }
    public ThongBaoCauHinh ChannelConfig=new(){Id=1,MaKenh="ZALO",Provider="ZALO_API",SecretReference="SecretStore:Zalo",BatchSize=20,MaxRetry=3,DelayBetweenMessagesMs=1000,RowVersion=new byte[8]};
}
public sealed class NotifyAuth(IOptionsMonitor<AuthenticationSchemeOptions> options,ILoggerFactory logger,UrlEncoder encoder):AuthenticationHandler<AuthenticationSchemeOptions>(options,logger,encoder)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if(!Request.Headers.TryGetValue("X-Test-Role",out var role))return Task.FromResult(AuthenticateResult.NoResult());
        var principal=new ClaimsPrincipal(new ClaimsIdentity(new[]{new Claim(ClaimTypes.NameIdentifier,"notificationTester"),new Claim(ClaimTypes.Role,role.ToString()),new Claim("MaNhanVien","000001"),new Claim("MaBoPhan","01")},"test"));
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(principal,"test")));
    }
}
