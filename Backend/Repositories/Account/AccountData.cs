using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.Account;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.Account;

public class AccountData(IDbHelper dbHelper) : IAccountData
{
    private const string ACCOUNT_MODULE_SQL = "HrmsApi.Sql.Account.";


    private readonly IDbHelper _dbHelper = dbHelper;

    public async Task<AccountResponse> Login(LoginAccount loginAccount, IUnitOfWorks uow = null)
    {
        // 1. Loading Sql File
        String sql = LoadQuery.SqlLoadQuery(String.Concat(ACCOUNT_MODULE_SQL, SqlConstantsLoader.AccountModule.SQL_LOGIN_ACCOUNT));
        SqlParameter[] param = new[] { new SqlParameter("@UserName", loginAccount.UserName), new SqlParameter("@Password", loginAccount.Password) };

        AccountResponse data = await _dbHelper.ExecuteSingleAsync<AccountResponse>(sql, System.Data.CommandType.Text, param, uow.Connection) ?? throw new Exception("User is not found");
        return data;
    }
}
