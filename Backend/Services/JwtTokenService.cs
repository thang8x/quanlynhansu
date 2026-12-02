using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using HrmsApi.Dto.Account;
using HrmsApi.Constants;
using Microsoft.IdentityModel.Tokens;

namespace HrmsApi.Services;

public class JwtTokenService(IConfiguration config) : IJwtTokenService
{
    private readonly IConfiguration _config = config;

    public (string Token, string JwtId) GenerateAccessToken(AccountResponse accountResponse)
    {
        IConfigurationSection jwtSettings = _config.GetSection("Jwt");
        var secretKey = jwtSettings["Key"]!;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var jwtId = Guid.NewGuid().ToString();
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, accountResponse.UserName),
            new(ClaimTypes.Name, accountResponse.UserName),
            new(AuthenticationConstants.EmployeeClaim, accountResponse.MaNhanVien),
            new(AuthenticationConstants.DepartmentClaim, accountResponse.MaBoPhan),
            new(ClaimTypes.Role, accountResponse.RoleId.ToString())
        };


        var expiresMinutes = double.Parse(jwtSettings["ExpireMinutes"] ?? AuthenticationConstants.DefaultAccessTokenExpiryMinutes);

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expiresMinutes),
            signingCredentials: creds
        );

        return (new JwtSecurityTokenHandler().WriteToken(token), jwtId);
    }
    public string GenerateRefreshToken()
    {
        var randomBytes = new byte[AuthenticationConstants.RefreshTokenBytes];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        return Convert.ToBase64String(randomBytes);
    }

    public ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
    {
        IConfigurationSection jwtSettings = _config.GetSection("Jwt");
        var tokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateIssuer = false,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!)),
            ValidateLifetime = false // Bỏ qua hạn dùng để đọc Claims của Token cũ
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        ClaimsPrincipal principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out SecurityToken? securityToken);

        if (securityToken is not JwtSecurityToken jwtToken ||
            !jwtToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
        {
            return null;
        }

        return principal;
    }
}
