using System.Security.Claims;
using System.Threading.RateLimiting;
using HrmsApi.Constants;
using HrmsApi.Dto.Notifications;
using HrmsApi.Repositories.Notifications;
using HrmsApi.Services.Notifications;
using HrmsApi.Workers;
using Microsoft.AspNetCore.RateLimiting;

namespace HrmsApi.Infrastructure;

public static class NotificationRegistration
{
    public static IServiceCollection AddHrmsNotifications(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<NotificationEmailOptions>(configuration.GetSection(NotificationConstants.Section));
        services.AddScoped<INotificationRepository, NotificationRepository>();
        services.AddScoped<INotificationPublicationRepository, NotificationRepository>();
        services.AddScoped<NotificationPublicationService>();
        services.AddScoped<NotificationService>(); services.AddScoped<IEmailProvider, GmailSmtpProvider>();
        services.AddSingleton<NotificationTemplateRenderer>(); services.AddScoped<NotificationDispatcher>();
        services.AddHostedService<NotificationBackgroundService>();
        services.AddAuthorization(options =>
        {
            foreach (var permission in NotificationConstants.Permissions)
                options.AddPolicy(permission, policy => policy.RequireAuthenticatedUser().RequireAssertion(ctx =>
                    NotificationSecurity.Can(ctx.User, permission)));
        });
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = 429;
            void Add(string name, int limit) => options.AddPolicy(name, context => RateLimitPartition.GetFixedWindowLimiter(
                context.User.FindFirstValue(ClaimTypes.NameIdentifier) ?? context.User.FindFirstValue("sub") ?? "anonymous", _ => new FixedWindowRateLimiterOptions { PermitLimit = limit, Window = TimeSpan.FromMinutes(1), QueueLimit = 0, AutoReplenishment = true }));
            Add("notification-test", 3); Add("notification-commands", 60);
        });
        return services;
    }
}
