using System.Data;
using System.Data.Common;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories;

/// <summary>
/// Provides shared SQL Server connection and command execution operations.
/// </summary>
public interface IDbHelper
{
    /// <summary>
    /// Executes a command and maps its data reader.
    /// </summary>
    /// <typeparam name="T">The mapped result type.</typeparam>
    /// <param name="commandText">The SQL text or stored procedure name.</param>
    /// <param name="map">Maps the open data reader to a result.</param>
    /// <param name="commandType">The command type.</param>
    /// <param name="parameters">The command parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <param name="cancellationToken">A token used to cancel connection and reader operations.</param>
    /// <returns>The mapped result.</returns>
    public Task<T> ExecuteReaderAsync<T>(string commandText, Func<DbDataReader, Task<T>> map,
        CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Executes a query and maps all returned rows to objects.
    /// </summary>
    /// <typeparam name="T">The mapped row type.</typeparam>
    /// <param name="commandText">The SQL text or stored procedure name.</param>
    /// <param name="commandType">The command type.</param>
    /// <param name="parameters">The command parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <returns>The mapped rows.</returns>
    public Task<List<T>> ExecuteQueryAsync<T>(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null) where T : new();

    /// <summary>
    /// Executes a query and maps its first row to an object.
    /// </summary>
    /// <typeparam name="T">The mapped row type.</typeparam>
    /// <param name="commandText">The SQL text or stored procedure name.</param>
    /// <param name="commandType">The command type.</param>
    /// <param name="parameters">The command parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <returns>The mapped row, or <see langword="default"/> if there are no rows.</returns>
    public Task<T?> ExecuteSingleAsync<T>(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null) where T : new();

    /// <summary>
    /// Executes a command that does not return rows.
    /// </summary>
    /// <param name="commandText">The SQL text or stored procedure name.</param>
    /// <param name="commandType">The command type.</param>
    /// <param name="parameters">The command parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <returns>The number of affected rows.</returns>
    public Task<int> ExecuteNonQueryAsync(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null);

    /// <summary>
    /// Executes a command and converts its first returned value to <typeparamref name="T"/>.
    /// </summary>
    /// <typeparam name="T">The scalar result type.</typeparam>
    /// <param name="commandText">The SQL text or stored procedure name.</param>
    /// <param name="commandType">The command type.</param>
    /// <param name="parameters">The command parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <returns>The scalar value, or <see langword="default"/> when the result is null.</returns>
    public Task<T?> ExecuteScalarAsync<T>(string commandText, CommandType commandType = CommandType.Text, SqlParameter[]? parameters = null, SqlConnection? connection = null, SqlTransaction? transaction = null);

    /// <summary>
    /// Creates and opens a SQL Server connection.
    /// </summary>
    /// <param name="cancellationToken">A token used to cancel opening the connection.</param>
    /// <returns>An open connection owned by the caller.</returns>
    public Task<SqlConnection> CreateConnectionAsync(CancellationToken cancellationToken = default);
}
