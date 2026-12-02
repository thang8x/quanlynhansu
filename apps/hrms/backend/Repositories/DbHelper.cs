using System.Data;
using System.Data.Common;
using HrmsApi.Constants;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories;

/// <summary>
/// Centralizes SQL Server connection, command, and result execution.
/// </summary>
public class DbHelper : IDbHelper
{
    private readonly string _connectionString;
    private readonly int _commandTimeoutSeconds;

    /// <summary>
    /// Initializes a helper using the configured database connection and timeouts.
    /// </summary>
    /// <param name="configuration">Application database configuration.</param>
    public DbHelper(IConfiguration configuration)
    {
#if DEBUG
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new ArgumentNullException("DefaultConnection is missing.");
#else
        var connectionString = configuration.GetConnectionString("AzureConnection")
            ?? throw new ArgumentNullException("DefaultConnection is missing.");
#endif
        _commandTimeoutSeconds = configuration.GetValue<int?>(DatabaseDefaults.CommandTimeoutKey) ?? DatabaseDefaults.CommandTimeoutSeconds;
        var connectionTimeout = configuration.GetValue<int?>(DatabaseDefaults.ConnectionTimeoutKey) ?? DatabaseDefaults.ConnectionTimeoutSeconds;
        if (_commandTimeoutSeconds <= 0 || connectionTimeout <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(configuration), "Database timeouts must be positive seconds.");
        }

        var builder = new SqlConnectionStringBuilder(connectionString)
        {
            ConnectTimeout = connectionTimeout
        };
        _connectionString = builder.ConnectionString;
    }

    /// <inheritdoc />
    public async Task<SqlConnection> CreateConnectionAsync(CancellationToken cancellationToken = default)
    {
        var conn = new SqlConnection(_connectionString);
        try
        {
            await conn.OpenAsync(cancellationToken);
            return conn;
        }
        catch
        {
            await conn.DisposeAsync();
            throw;
        }
    }

    /// <inheritdoc />
    public Task<T> ExecuteReaderAsync<T>(string commandText, Func<DbDataReader, Task<T>> map,
        CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(map);
        return ExecuteCommandAsync(commandText, commandType, parameters, connection, transaction, async command =>
        {
            await using SqlDataReader reader = await command.ExecuteReaderAsync(cancellationToken);
            return await map(reader);
        }, cancellationToken);
    }

    /// <inheritdoc />
    public Task<List<T>> ExecuteQueryAsync<T>(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null) where T : new() =>
        ExecuteReaderAsync(commandText, reader => reader.MapToListAsync<T>(), commandType, parameters, connection, transaction);

    /// <inheritdoc />
    public Task<T?> ExecuteSingleAsync<T>(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null) where T : new() =>
        ExecuteReaderAsync(commandText, reader => reader.MapToSingleAsync<T>(), commandType, parameters, connection, transaction);

    /// <inheritdoc />
    public Task<int> ExecuteNonQueryAsync(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null) =>
        ExecuteCommandAsync(commandText, commandType, parameters, connection, transaction, command => command.ExecuteNonQueryAsync());

    /// <inheritdoc />
    public Task<T?> ExecuteScalarAsync<T>(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null) =>
        ExecuteCommandAsync(commandText, commandType, parameters, connection, transaction, async command =>
        {
            object? res = await command.ExecuteScalarAsync();
            if (res == null || res == DBNull.Value)
            {
                return default;
            }

            return res is T value ? value : (T)Convert.ChangeType(res, typeof(T));
        });

    private async Task<T> ExecuteCommandAsync<T>(string commandText, CommandType commandType,
        SqlParameter[]? parameters, SqlConnection? connection, SqlTransaction? transaction,
        Func<SqlCommand, Task<T>> execute, CancellationToken cancellationToken = default)
    {
        bool ownsConnection = connection == null;
        SqlConnection activeConnection = connection ?? await CreateConnectionAsync(cancellationToken);
        try
        {
            await using SqlCommand command = CreateCommand(activeConnection, commandText, commandType, parameters, transaction);
            return await execute(command);
        }
        finally
        {
            if (ownsConnection)
            {
                await activeConnection.DisposeAsync();
            }
        }
    }

    private SqlCommand CreateCommand(SqlConnection conn, string text, CommandType type, SqlParameter[]? parameters, SqlTransaction? transaction)
    {
        var cmd = new SqlCommand(text, conn) { CommandType = type, Transaction = transaction, CommandTimeout = _commandTimeoutSeconds };
        if (parameters != null && parameters.Length > 0)
        {
            cmd.Parameters.AddRange(parameters);
        }

        return cmd;
    }
}
