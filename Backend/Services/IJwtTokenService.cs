using System.Security.Claims;
using HrmsApi.Dto.Account;

namespace HrmsApi.Services;

public interface IJwtTokenService
{
    public (string Token, string JwtId) GenerateAccessToken(AccountResponse accountResponse);
    public string GenerateRefreshToken();

    public ClaimsPrincipal? GetPrincipalFromExpiredToken(string token);
}
