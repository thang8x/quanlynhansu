using HrmsApi.Dto;
using HrmsApi.Repositories;
namespace HrmsApi.Common;

/// <summary>
/// Provides shared transaction wrappers for service operations.
/// </summary>
public static class ServiceTransactions
{
    /// <summary>
    /// Runs an operation in a transaction and commits only when its result indicates success.
    /// </summary>
    /// <typeparam name="T">The operation result type.</typeparam>
    /// <param name="uow">The unit of work that owns the transaction.</param>
    /// <param name="action">The operation to execute.</param>
    /// <returns>The operation result.</returns>
    public static Task<ActionResults<T>> InTransactionAsync<T>(this IUnitOfWorks uow,
        Func<Task<ActionResults<T>>> action) =>
        RunAsync(uow, action, result => result.IsResults);

    /// <summary>
    /// Runs an operation in a transaction and commits when it completes successfully.
    /// </summary>
    /// <typeparam name="T">The operation result type.</typeparam>
    /// <param name="uow">The unit of work that owns the transaction.</param>
    /// <param name="action">The operation to execute.</param>
    /// <returns>The operation result.</returns>
    public static Task<T> TransactionAsync<T>(this IUnitOfWorks uow, Func<Task<T>> action) =>
        RunAsync(uow, action, _ => true);

    private static async Task<T> RunAsync<T>(IUnitOfWorks uow, Func<Task<T>> action, Func<T, bool> shouldCommit)
    {
        // Begin stays outside the try: a failed begin must not roll back a transaction we do not own.
        await uow.BeginTransactionAsync();
        T result;
        try
        {
            result = await action();
            if (shouldCommit(result))
            {
                await uow.CommitAsync();
                return result;
            }
        }
        catch
        {
            // Preserve the original operation/commit exception if cleanup also fails.
            try { await uow.RollbackAsync(); }
            catch { /* UnitOfWorks disposes the connection and transaction in its finally. */ }
            throw;
        }

        await uow.RollbackAsync();
        return result;
    }
}
