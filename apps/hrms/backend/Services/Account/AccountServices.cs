using HrmsApi.Common;
using System.Security.Claims;
using HrmsApi.Dto;
using HrmsApi.Dto.Account;
using HrmsApi.Constants;
using HrmsApi.Repositories;
using HrmsApi.Repositories.Account;
using Microsoft.AspNetCore.Mvc;

namespace HrmsApi.Services.Account;

public class AccountServices(IAccountData iAccountData, IUnitOfWorks iUnitOfWorks, IJwtTokenService jwtTokenService, ITokenRepository tokenRepository) : IAccountServices
{
    private readonly IAccountData _iAccountData = iAccountData;
    private readonly IUnitOfWorks _iUnitOfWorks = iUnitOfWorks;
    private readonly ITokenRepository _tokenRepository = tokenRepository;
    private readonly IJwtTokenService _jwtTokenService = jwtTokenService;
    public async Task<ActionResults<AccountResponse>> Login(LoginAccount loginAccount)
    {
        try
        {
            AccountResponse accountResponse = await _iAccountData.Login(loginAccount, _iUnitOfWorks);
            if (accountResponse == null)
            {
                return new ActionResults<AccountResponse>()
                {
                    IsResults = false,
                    Message = "Account is not exists"
                };
            }

            (string? accessToken, string? jwtId) = _jwtTokenService.GenerateAccessToken(accountResponse);
            var refreshToken = _jwtTokenService.GenerateRefreshToken();
            accountResponse.AccessToken = accessToken;
            accountResponse.RefeshToken = refreshToken;
            accountResponse.LoginDateTime = DateTime.Now;
            await _tokenRepository.SaveTokenAsync(new UserRefreshToken { UserName = accountResponse.UserName, RefreshToken = refreshToken, JwtId = jwtId, ExpiresAt = DateTime.UtcNow.AddDays(AuthenticationConstants.RefreshTokenLifetimeDays) }, _iUnitOfWorks);
            return new ActionResults<AccountResponse>()
            {
                IsResults = true,
                Data = accountResponse
            };
        }
        catch (Exception ex)
        {
            throw new Exception(ex.Message);
        }
    }

    public async Task<ActionResults<bool>> Logout(string refreshToken)
    {
        var result = await _tokenRepository.RevokeTokenAsync(refreshToken);
        return new ActionResults<bool>
        {
            IsResults = result,
            Message = result ? "Đăng xuất thành công." : "Token không hợp lệ."
        };
    }

    public async Task<ActionResults<AccountResponse>> RefreshToken(string accessToken, string refreshToken)
    {
        // 1. Kiểm tra Claims từ AccessToken cũ
        ClaimsPrincipal? principal = _jwtTokenService.GetPrincipalFromExpiredToken(accessToken);
        if (principal == null)
        {
            return new ActionResults<AccountResponse>
            {
                IsResults = false,
                Message = "AccessToken không hợp lệ."
            };
        }

        var userName = principal.FindFirstValue(ClaimTypes.NameIdentifier) ?? principal.FindFirstValue("sub");
        var jwtId = principal.FindFirstValue("jti");
        // 2. Kiểm tra RefreshToken trong SQL Server
        UserRefreshToken? storedToken = await _tokenRepository.GetByTokenAsync(refreshToken);
        if (storedToken == null || storedToken.UserName != userName || storedToken.JwtId != jwtId)
        {
            return new ActionResults<AccountResponse>
            {
                IsResults = false,
                Message = "RefreshToken không khớp hoặc không tồn tại."
            };
        }

        if (storedToken.IsRevoked)
        {
            // Cảnh báo bảo mật: Token đã bị thu hồi trước đó nhưng vẫn bị dùng lại -> Thu hồi toàn bộ token của User
            await _tokenRepository.RevokeAllAsync(userName);
            return new ActionResults<AccountResponse>
            {
                IsResults = false,
                Message = "Token đã bị thu hồi vì lý do bảo mật."
            };
        }

        if (storedToken.ExpiresAt < DateTime.UtcNow)
        {
            return new ActionResults<AccountResponse>
            {
                IsResults = false,
                Message = "RefreshToken đã hết hạn. Vui lòng đăng nhập lại."
            };
        }

        await _iUnitOfWorks.BeginTransactionAsync();
        ActionResults<AccountResponse> transactionResult1;
        try
        {
            // Thu hồi token hiện tại
            await _tokenRepository.RevokeTokenAsync(refreshToken, _iUnitOfWorks);
            // Tạo cặp token mới
            var maNhanVien = principal.FindFirstValue(AuthenticationConstants.EmployeeClaim);
            var roleId = principal.FindFirstValue(AuthenticationConstants.RoleIdClaim);

            (string? newAccessToken, string? newJwtId) = _jwtTokenService.GenerateAccessToken(new AccountResponse() { UserName = userName, MaNhanVien = maNhanVien, RoleId = Int32.Parse(roleId) });
            var newRefreshToken = _jwtTokenService.GenerateRefreshToken();
            await _tokenRepository.SaveTokenAsync(new UserRefreshToken { UserName = userName!, RefreshToken = newRefreshToken, JwtId = newJwtId, ExpiresAt = DateTime.UtcNow.AddDays(AuthenticationConstants.RefreshTokenLifetimeDays) }, _iUnitOfWorks);
            transactionResult1 = new ActionResults<AccountResponse>
            {
                IsResults = true,
                Message = "Gia hạn token thành công.",
                Data = new AccountResponse
                {
                    UserName = userName!,
                    MaNhanVien = maNhanVien ?? string.Empty,
                    RoleId = int.TryParse(roleId, out var rId) ? rId : 0,
                    AccessToken = newAccessToken,
                    RefeshToken = newRefreshToken,
                    LoginDateTime = DateTime.Now
                }
            };
            if (transactionResult1.IsResults)
            {
                await _iUnitOfWorks.CommitAsync();
            }
        }
        catch
        {
            try
            {
                await _iUnitOfWorks.RollbackAsync();
            }
            catch
            {
                // Preserve the original operation/commit exception.
            }

            throw;
        }

        if (!transactionResult1.IsResults)
        {
            await _iUnitOfWorks.RollbackAsync();
        }

        return transactionResult1;
    }
}
