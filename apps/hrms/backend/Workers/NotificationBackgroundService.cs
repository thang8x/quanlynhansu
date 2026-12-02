using System.Text.Json;
using System.Diagnostics;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;
using HrmsApi.Repositories.Notifications;
using HrmsApi.Services.Notifications;
using Microsoft.Extensions.Options;

namespace HrmsApi.Workers;

public sealed class NotificationDispatcher(INotificationRepository repository, IEmailProvider provider,
    IOptionsMonitor<NotificationEmailOptions> options, ILogger<NotificationDispatcher> logger, NotificationTemplateRenderer? renderer = null)
{
    public async Task<int> CycleAsync(string worker, CancellationToken stoppingToken)
    {
        if (!options.CurrentValue.Enabled) return 0;
        NotificationSecurity.RuntimeOptions(options.CurrentValue);
        if (!await repository.ReadyAsync(stoppingToken)) return 0;
        var initial = await repository.ConfigAsync(stoppingToken);
        if (initial is null || !initial.IsEnabled) return 0;
        await repository.RecoverAsync(stoppingToken);
        int completed = 0; var batches = new HashSet<long>();
        for (int i = 0; i < Math.Min(initial.BatchSize, 20) && !stoppingToken.IsCancellationRequested; i++)
        {
            if (!options.CurrentValue.Enabled) break;
            var config = i == 0 ? initial : await repository.ConfigAsync(stoppingToken);
            if (config is null || !config.IsEnabled) break;
            var current = options.CurrentValue; NotificationSecurity.RuntimeOptions(current);
            var claimed = await repository.ClaimAsync(worker, current.LockSeconds, stoppingToken);
            if (claimed.Count == 0) break;
            // A mismatch is an incompatible dispatcher/procedure, not a failed non-email message.
            var row = claimed.Single();
            if (row.MaKenh != NotificationConstants.Email) throw new InvalidOperationException("Notification channel migration required");
            if (row.LockedUntil is null || DateTime.SpecifyKind(row.LockedUntil.Value, DateTimeKind.Utc) <= DateTime.UtcNow.AddSeconds(current.TimeoutSeconds + 10))
                continue; // Recover will mark UNKNOWN; never start SMTP outside its lease budget.
            var clock = Stopwatch.StartNew(); string result = "SENT", code = "", messageId = ""; bool providerInvoked = false;
            try
            {
                if (!NotificationSecurity.Mailbox(row.DiaChiNguoiNhan) || !NotificationSecurity.Mailbox(config.SenderEmail)) throw new EmailDeliveryException("FAILED", "INVALID_MAILBOX");
                if (string.IsNullOrEmpty(row.NoiDung))
                {
                    var frozen = await repository.RenderedAsync(row.Id, stoppingToken);
                    if (frozen is null)
                    {
                        var template = row.MauId.HasValue ? await repository.TemplateAsync(row.MauId.Value, stoppingToken) : null;
                        if (template is null || template.MaKenh != NotificationConstants.Email) throw new EmailDeliveryException("FAILED", "MISSING_TEMPLATE_SNAPSHOT");
                        using var payload = JsonDocument.Parse(row.PayloadJson ?? "{}", new JsonDocumentOptions { MaxDepth = 8 });
                        if (payload.RootElement.ValueKind != JsonValueKind.Object) throw new EmailDeliveryException("FAILED", "INVALID_PAYLOAD");
                        var values = new Dictionary<string, string>(StringComparer.Ordinal);
                        foreach (var field in payload.RootElement.EnumerateObject())
                        {
                            if (values.Count >= 64 || field.Value.ValueKind is JsonValueKind.Array or JsonValueKind.Object) throw new EmailDeliveryException("FAILED", "INVALID_PAYLOAD");
                            if (!values.TryAdd(field.Name, field.Value.ValueKind == JsonValueKind.String ? field.Value.GetString() ?? "" : field.Value.ToString())) throw new EmailDeliveryException("FAILED", "INVALID_PAYLOAD");
                        }
                        var resultSnapshot = (renderer ?? new NotificationTemplateRenderer()).Render(row.TieuDe ?? template.TieuDe ?? "", template.NoiDung, values, current.AllowedLinkHosts);
                        frozen = await repository.FreezeAsync(row.Id, worker, row.SoLanThu, resultSnapshot.Subject, resultSnapshot.Html, stoppingToken);
                    }
                    row.TieuDe = frozen.TieuDe; row.NoiDung = frozen.NoiDung;
                }
                if (string.IsNullOrEmpty(row.TieuDe) || row.TieuDe.Length > 300 || row.TieuDe.Contains('\r') || row.TieuDe.Contains('\n') || string.IsNullOrEmpty(row.NoiDung)) throw new EmailDeliveryException("FAILED", "INVALID_SNAPSHOT");
                NotificationTemplateRenderer.ValidateHtml(row.NoiDung, current.AllowedLinkHosts);
                if (DateTime.SpecifyKind(row.LockedUntil!.Value, DateTimeKind.Utc) <= DateTime.UtcNow.AddSeconds(current.TimeoutSeconds + 10)) throw new EmailDeliveryException("UNKNOWN", "LEASE_BUDGET_EXHAUSTED");
                messageId = $"hrms-{row.Id}@{config.SenderEmail!.Split('@')[1]}";
                providerInvoked = true;
                var sent = await provider.SendAsync(new(row.DiaChiNguoiNhan, row.TieuDe, row.NoiDung, messageId, config), stoppingToken);
                messageId = sent.MessageId;
            }
            catch (EmailDeliveryException ex) { result = ex.Result; code = ex.Code; }
            catch (JsonException) { result = "FAILED"; code = "INVALID_PAYLOAD"; }
            catch (HrmsApi.Common.BusinessException) { result = "FAILED"; code = "INVALID_SNAPSHOT"; }
            catch (Exception) { result = providerInvoked ? "UNKNOWN" : "RETRY"; code = providerInvoked ? "UNEXPECTED_SEND_OUTCOME" : "SNAPSHOT_UNAVAILABLE"; }
            clock.Stop();
            // Completion must get a short independent budget even during host shutdown.
            using var completionDeadline = new CancellationTokenSource(TimeSpan.FromSeconds(10));
            try
            {
                await repository.CompleteAsync(new(row.Id, worker, row.SoLanThu, result, string.IsNullOrEmpty(messageId) ? null : messageId,
                string.IsNullOrEmpty(code) ? null : code, string.IsNullOrEmpty(code) ? null : code, NotificationSecurity.Backoff(row.SoLanThu), (int)Math.Min(clock.ElapsedMilliseconds, int.MaxValue)), completionDeadline.Token);
            }
            catch (Exception)
            {
                logger.LogWarning("Notification completion unavailable {OutboxId} {WorkerId} {Attempt} result {Result}", row.Id, worker, row.SoLanThu, result);
                throw;
            }
            logger.LogInformation("Notification {OutboxId} batch {DotGuiId} worker {WorkerId} attempt {Attempt} correlation {CorrelationId} result {Result} duration {DurationMs}", row.Id, row.DotGuiId, worker, row.SoLanThu, $"outbox-{row.Id}", result, clock.ElapsedMilliseconds);
            if (row.DotGuiId.HasValue) batches.Add(row.DotGuiId.Value);
            completed++;
            await Task.Delay(config.DelayBetweenMessagesMs, stoppingToken);
        }
        foreach (var batch in batches) await repository.StatisticsAsync(batch, stoppingToken);
        return completed;
    }
}
public sealed class NotificationBackgroundService(IServiceScopeFactory scopes, IOptionsMonitor<NotificationEmailOptions> options,
    ILogger<NotificationBackgroundService> logger) : BackgroundService
{
    private readonly string _worker = Environment.MachineName[..Math.Min(Environment.MachineName.Length, 40)] + "-" + Guid.NewGuid().ToString("N");
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                if (options.CurrentValue.Enabled)
                {
                    await using var scope = scopes.CreateAsyncScope();
                    await scope.ServiceProvider.GetRequiredService<NotificationDispatcher>().CycleAsync(_worker, stoppingToken);
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex)
            {
                // Never log SQL/provider exception text: it may contain a recipient or secret.
                logger.LogWarning("Notification cycle unavailable. ErrorType {ErrorType}", ex.GetType().Name);
            }
            try { await Task.Delay(TimeSpan.FromSeconds(Math.Clamp(options.CurrentValue.WorkerPollSeconds, 1, 300)), stoppingToken); }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
        }
    }
}
