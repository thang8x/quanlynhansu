using HrmsApi.Dto.Account;
using Microsoft.AspNetCore.Mvc;

namespace HrmsApi.Repositories.Account;

public interface IAccountData
{
    public Task<AccountResponse> Login(LoginAccount loginAccount, IUnitOfWorks uow = null);
}
