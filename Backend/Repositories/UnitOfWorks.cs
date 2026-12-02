using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories;

public class UnitOfWorks(IDbHelper dbHelper) : IUnitOfWorks, IAsyncDisposable
{
    private readonly IDbHelper _dbHelper = dbHelper;
    private SqlConnection? _connection;
    private SqlTransaction? _transaction;

    public SqlConnection? Connection => _connection;
    public SqlTransaction? Transaction => _transaction;

    public async Task BeginTransactionAsync()
    {
        if (_transaction != null)
        {
            throw new InvalidOperationException("Transaction already started.");
        }

        _connection = await _dbHelper.CreateConnectionAsync();
        try
        {
            _transaction = (SqlTransaction)await _connection.BeginTransactionAsync();
        }
        catch
        {
            await ClearAsync();
            throw;
        }
    }

    public async Task CommitAsync()
    {
        if (_transaction == null)
        {
            throw new InvalidOperationException("No transaction to commit.");
        }

        try
        {
            await _transaction.CommitAsync();
        }
        catch
        {
            await RollbackAsync();
            throw;
        }
        finally
        {
            await ClearAsync();
        }
    }

    public async Task RollbackAsync()
    {
        try
        {
            if (_transaction != null)
            {
                await _transaction.RollbackAsync();
            }
        }
        finally
        {
            await ClearAsync();
        }
    }

    private async Task ClearAsync()
    {
        SqlTransaction? transaction = _transaction;
        SqlConnection? connection = _connection;
        _transaction = null;
        _connection = null;
        try
        {
            if (transaction != null)
            {
                await transaction.DisposeAsync();
            }
        }
        finally
        {
            if (connection != null)
            {
                await connection.DisposeAsync();
            }
        }
    }

    public async ValueTask DisposeAsync()
    {
        await RollbackAsync();
    }
}
