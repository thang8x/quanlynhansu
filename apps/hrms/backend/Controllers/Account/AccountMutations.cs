using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.Account;
using HrmsApi.Services.Account;

namespace HrmsApi.Controllers.Account;

[ExtendObjectType(typeof(RootMutations))]
public class AccountMutations
{

    public async Task<ActionResults<AccountResponse>> Authentication([Service] IAccountServices accountServices, LoginAccount loginAccount)
    {
        ActionResults<AccountResponse> responses = await accountServices.Login(loginAccount);

        return responses;
    }

    // Public: Gia hạn Token
    public async Task<ActionResults<AccountResponse>> RefreshToken(
        string accessToken,
        string refreshToken,
        [Service] IAccountServices accountServices)
    {
        return await accountServices.RefreshToken(accessToken, refreshToken);
    }

    // Đăng xuất: Thu hồi RefreshToken
    public async Task<ActionResults<bool>> Logout(
        string refreshToken,
        [Service] IAccountServices accountServices)
    {
        return await accountServices.Logout(refreshToken);
    }
}
