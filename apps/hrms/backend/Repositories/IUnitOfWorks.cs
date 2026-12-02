using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories;

public interface IUnitOfWorks
{
    public SqlConnection? Connection { get; }
    public SqlTransaction? Transaction { get; }
    public Task BeginTransactionAsync();
    public Task CommitAsync();
    public Task RollbackAsync();
}
