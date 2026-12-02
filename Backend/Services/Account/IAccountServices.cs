using HrmsApi.Dto;
using HrmsApi.Dto.Account;

namespace HrmsApi.Services.Account;

public interface IAccountServices
{
    public Task<ActionResults<AccountResponse>> Login(LoginAccount loginAccount);
    public Task<ActionResults<AccountResponse>> RefreshToken(string accessToken, string refreshToken);
    public Task<ActionResults<bool>> Logout(string refreshToken);
}
