using System.Data;
using HrmsApi.Dto;
using HrmsApi.Constants;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories;

/// <summary>
/// Represents the status row returned by a business stored procedure.
/// </summary>
public sealed record BusinessResult(bool IsResult, string Messages);

/// <summary>
/// Executes stored procedures that return mapped rows, result sets, or business status.
/// </summary>
public interface IAdoNetExecute
{
    /// <summary>
    /// Executes a stored procedure and captures its return code and all result sets.
    /// </summary>
    /// <param name="procedure">The stored procedure name.</param>
    /// <param name="parameters">The stored procedure parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <param name="cancellationToken">A token used to cancel database operations.</param>
    /// <returns>The stored procedure return code and result sets.</returns>
    public Task<StoredProcedureResultDto> ExecuteProcedureAsync(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Executes a stored procedure that returns a single business-status row.
    /// </summary>
    /// <param name="procedure">The stored procedure name.</param>
    /// <param name="parameters">The stored procedure parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <param name="cancellationToken">A token used to cancel database operations.</param>
    /// <returns>The procedure's success flag and message.</returns>
    public Task<BusinessResult> ExecuteBusinessAsync(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Executes a stored procedure and copies its first result set to a data table.
    /// </summary>
    /// <param name="procedure">The stored procedure name.</param>
    /// <param name="parameters">The stored procedure parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <param name="cancellationToken">A token used to cancel database operations.</param>
    /// <returns>The first result set as a data table.</returns>
    public Task<DataTable> QueryTableAsync(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default);

    /// <summary>
    /// Executes a stored procedure and maps its first result set to objects.
    /// </summary>
    /// <typeparam name="T">The mapped row type.</typeparam>
    /// <param name="procedure">The stored procedure name.</param>
    /// <param name="parameters">The stored procedure parameters, if any.</param>
    /// <param name="connection">An optional caller-owned open connection.</param>
    /// <param name="transaction">An optional caller-owned transaction.</param>
    /// <param name="cancellationToken">A token used to cancel database operations.</param>
    /// <returns>The mapped rows.</returns>
    public Task<List<T>> QueryAsync<T>(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default) where T : new();
}

/// <summary>
/// Executes stored procedures through the shared database helper and supports caller-owned transactions.
/// </summary>
public sealed class AdoNetExecute : IAdoNetExecute
{
    private readonly IDbHelper _db;

    /// <summary>
    /// Initializes the stored procedure executor.
    /// </summary>
    /// <param name="db">The shared database helper.</param>
    /// <param name="configuration">Application command-timeout configuration.</param>
    public AdoNetExecute(IDbHelper db, IConfiguration configuration)
    {
        _db = db;
        int timeout = configuration.GetValue<int?>(DatabaseDefaults.CommandTimeoutKey) ?? DatabaseDefaults.CommandTimeoutSeconds;
        if (timeout <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(configuration));
        }
    }

    /// <inheritdoc />
    public async Task<StoredProcedureResultDto> ExecuteProcedureAsync(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default)
    {
        var returnValue = new SqlParameter("@ReturnValue", SqlDbType.Int) { Direction = ParameterDirection.ReturnValue };
        var results = await ReadAsync(procedure, [.. parameters ?? [], returnValue], connection, transaction,
            reader => StoredProcedureResultReader.ReadAllAsync(reader, cancellationToken), cancellationToken);
        // ReadAsync disposes the reader before completing, making RETURN available even with NOCOUNT ON.
        if (returnValue.Value is not int returnCode)
            throw new InvalidOperationException("The procedure did not provide an integer RETURN code.");
        return new() { ReturnCode = returnCode, ResultSets = results };
    }

    /// <inheritdoc />
    public Task<BusinessResult> ExecuteBusinessAsync(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default)
    {
        return ReadAsync(procedure, parameters, connection, transaction, async reader =>
        {
            int resultIndex = reader.GetOrdinal("IsResult");
            int messageIndex = reader.GetOrdinal("Messages");
            if (!await reader.ReadAsync(cancellationToken))
            {
                throw new InvalidOperationException("The procedure did not return a business result.");
            }

            bool success = reader.GetValue(resultIndex) switch
            {
                bool value => value,
                int value when value is 0 or 1 => value == 1,
                _ => throw new InvalidOperationException("IsResult must be a non-null BIT or INT 0/1.")
            };
            string message = reader.IsDBNull(messageIndex) ? string.Empty : reader.GetString(messageIndex);
            if (await reader.ReadAsync(cancellationToken) || await reader.NextResultAsync(cancellationToken))
            {
                throw new InvalidOperationException("Expected exactly one business result row and result set.");
            }

            return new BusinessResult(success, message);
        }, cancellationToken);
    }

    /// <inheritdoc />
    public Task<List<T>> QueryAsync<T>(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default) where T : new()
    {
        return ReadAsync(procedure, parameters, connection, transaction,
            reader => reader.MapToListAsync<T>(cancellationToken), cancellationToken);
    }

    /// <inheritdoc />
    public Task<DataTable> QueryTableAsync(string procedure, SqlParameter[]? parameters = null,
        SqlConnection? connection = null, SqlTransaction? transaction = null, CancellationToken cancellationToken = default)
    {
        return ReadAsync(procedure, parameters, connection, transaction, async reader =>
        {
            var table = new DataTable();
            try
            {
                for (int i = 0; i < reader.FieldCount; i++)
                {
                    table.Columns.Add(reader.GetName(i), reader.GetFieldType(i));
                }

                table.BeginLoadData();
                try
                {
                    while (await reader.ReadAsync(cancellationToken))
                    {
                        var values = new object[reader.FieldCount];
                        reader.GetValues(values);
                        table.Rows.Add(values);
                    }
                }
                finally { table.EndLoadData(); }
                return table;
            }
            catch
            {
                table.Dispose();
                throw;
            }
        }, cancellationToken);
    }

    private async Task<T> ReadAsync<T>(string procedure, SqlParameter[]? parameters,
        SqlConnection? connection, SqlTransaction? transaction, Func<SqlDataReader, Task<T>> read,
        CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(procedure);
        cancellationToken.ThrowIfCancellationRequested();
        if (transaction != null)
        {
            SqlConnection transactionConnection = transaction.Connection
                ?? throw new InvalidOperationException("The transaction is no longer active.");
            if (connection != null && !ReferenceEquals(connection, transactionConnection))
            {
                throw new ArgumentException("Connection does not belong to the transaction.", nameof(connection));
            }

            connection = transactionConnection;
        }
        if (connection != null && connection.State != ConnectionState.Open)
        {
            throw new InvalidOperationException("An external connection must already be open.");
        }

        return await _db.ExecuteReaderAsync(procedure, reader => read((SqlDataReader)reader), CommandType.StoredProcedure,
            parameters, connection, transaction, cancellationToken);
    }
}
