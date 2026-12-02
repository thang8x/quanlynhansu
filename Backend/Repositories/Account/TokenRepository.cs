using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.Account;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.Account;

public interface ITokenRepository
{
    public Task SaveTokenAsync(UserRefreshToken token, IUnitOfWorks? uow = null);
    public Task<UserRefreshToken?> GetByTokenAsync(string refreshToken, IUnitOfWorks? uow = null);
    public Task<bool> RevokeTokenAsync(string refreshToken, IUnitOfWorks? uow = null);
    public Task<bool> RevokeAllAsync(string userName, IUnitOfWorks? uow = null);
}

public class TokenRepository(IDbHelper dbHelper) : ITokenRepository
{
    private readonly IDbHelper _dbHelper = dbHelper;

    private static readonly string SqlSave;
    private static readonly string SqlGet;
    private static readonly string SqlRevoke;
    private static readonly string SqlRevokeAll;

    static TokenRepository()
    {
        try
        {
            SqlSave = LoadQuery.SqlLoadQuery("HrmsApi.Sql.Account.SaveRefreshToken.sql");
            SqlGet = LoadQuery.SqlLoadQuery("HrmsApi.Sql.Account.GetRefreshToken.sql");
            SqlRevoke = LoadQuery.SqlLoadQuery("HrmsApi.Sql.Account.RevokeRefreshToken.sql");
            SqlRevokeAll = LoadQuery.SqlLoadQuery("HrmsApi.Sql.Account.RevokeAllUserTokens.sql");
        }
        catch (Exception ex)
        {
            // In toàn bộ lỗi thực sự ra cửa sổ Output / Debug của Visual Studio
            System.Diagnostics.Debug.WriteLine($"[CRITICAL ERROR in TokenRepository Static Init]: {ex}");
            Console.WriteLine($"[CRITICAL ERROR in TokenRepository Static Init]: {ex}");
            throw; // Giữ lại throw để debug
        }
    }

    public async Task SaveTokenAsync(UserRefreshToken token, IUnitOfWorks? uow = null)
    {
        try
        {
            SqlParameter[] parameters = new[]
        {
        new SqlParameter("@UserName", token.UserName),
        new SqlParameter("@RefreshToken", token.RefreshToken),
        new SqlParameter("@JwtId", token.JwtId),
        new SqlParameter("@ExpiresAt", token.ExpiresAt)
    };

            await _dbHelper.ExecuteNonQueryAsync(SqlSave, CommandType.Text, parameters, uow?.Connection, uow?.Transaction);
        }
        catch (Exception ex)
        {
            throw new Exception(ex.Message);
        }

    }

    public async Task<UserRefreshToken?> GetByTokenAsync(string refreshToken, IUnitOfWorks? uow = null)
    {
        SqlParameter[] parameters = new[] { new SqlParameter("@RefreshToken", refreshToken) };
        return await _dbHelper.ExecuteSingleAsync<UserRefreshToken>(SqlGet, CommandType.Text, parameters, uow?.Connection, uow?.Transaction);
    }

    public async Task<bool> RevokeTokenAsync(string refreshToken, IUnitOfWorks? uow = null)
    {
        SqlParameter[] parameters = new[] { new SqlParameter("@RefreshToken", refreshToken) };
        int affected = await _dbHelper.ExecuteNonQueryAsync(SqlRevoke, CommandType.Text, parameters, uow?.Connection, uow?.Transaction);
        return affected > 0;
    }

    public async Task<bool> RevokeAllAsync(string userName, IUnitOfWorks? uow = null)
    {
        SqlParameter[] parameters = new[] { new SqlParameter("@UserName", userName) };
        int affected = await _dbHelper.ExecuteNonQueryAsync(SqlRevokeAll, CommandType.Text, parameters, uow?.Connection, uow?.Transaction);
        return affected > 0;
    }
}
