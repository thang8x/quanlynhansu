using System.Security.Claims;
namespace HrmsApi.Common;

/// <summary>
/// Provides consistent access to the authenticated user's audit identity.
/// </summary>
public static class CurrentUserExtensions
{
    /// <summary>
    /// Gets the authenticated user's audit identity when it is present and within the supported length.
    /// </summary>
    /// <param name="context">The HTTP context accessor.</param>
    /// <param name="maxLength">The maximum permitted identity length.</param>
    /// <returns>The identity value, or <see langword="null"/> when it is unavailable or invalid.</returns>
    /// <remarks>The identity is not trimmed or silently truncated.</remarks>
    public static string? CurrentUserName(this IHttpContextAccessor context, int maxLength = 20)
    {
        var principal = context.HttpContext?.User;
        if (principal?.Identity?.IsAuthenticated != true) return null;
        var value = principal.FindFirstValue(ClaimTypes.NameIdentifier) ?? principal.FindFirstValue("sub");
        return string.IsNullOrWhiteSpace(value) || value.Length > maxLength ? null : value;
    }

    /// <summary>
    /// Gets the authenticated user's audit identity or throws a business exception.
    /// </summary>
    /// <param name="context">The HTTP context accessor.</param>
    /// <param name="errorCode">The business error code used when the identity is invalid.</param>
    /// <param name="maxLength">The maximum permitted identity length.</param>
    /// <returns>The validated identity value.</returns>
    /// <exception cref="BusinessException">The identity is unavailable or exceeds the supported length.</exception>
    public static string RequireCurrentUserName(this IHttpContextAccessor context, string errorCode, int maxLength = 20) =>
        context.CurrentUserName(maxLength) ?? throw new BusinessException(errorCode);
}
