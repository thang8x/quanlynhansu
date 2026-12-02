namespace HrmsApi.Constants;

public static class ApplicationDefaults
{
    public const string CorsPolicy = "Frontend";
    public const string CorsAllowedOriginsKey = "Cors:AllowedOrigins";
    public static IReadOnlyList<string> CorsAllowedOrigins { get; } = Array.AsReadOnly(new[]
    {
        "http://127.0.0.1:5173",
        "http://localhost:5173"
    });
}
