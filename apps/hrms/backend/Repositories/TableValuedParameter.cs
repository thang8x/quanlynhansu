using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.Data.SqlClient.Server;

namespace HrmsApi.Repositories;

public static class TableValuedParameter
{
    /// <summary>The table columns must match the SQL table type in order and type.</summary>
    public static SqlParameter Create(string name, string typeName, DataTable table)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(typeName);
        ArgumentNullException.ThrowIfNull(table);
        if (table.Columns.Count == 0)
        {
            throw new ArgumentException("TVP requires columns.", nameof(table));
        }

        return new SqlParameter(name, SqlDbType.Structured) { TypeName = typeName, Value = table };
    }

    /// <summary>
    /// Streams list rows without a second DataTable allocation. Metadata order and types must match
    /// the SQL table type. Do not mutate items until execution completes. Create fresh parameters per call.
    /// </summary>
    public static SqlParameter Create<T>(string name, string typeName, IReadOnlyCollection<T> items,
        SqlMetaData[] columns, Action<SqlDataRecord, T> map, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(typeName);
        ArgumentNullException.ThrowIfNull(items);
        ArgumentNullException.ThrowIfNull(columns);
        ArgumentNullException.ThrowIfNull(map);
        if (columns.Length == 0)
        {
            throw new ArgumentException("TVP requires column metadata.", nameof(columns));
        }

        var metadata = (SqlMetaData[])columns.Clone();
        return new SqlParameter(name, SqlDbType.Structured)
        {
            TypeName = typeName,
            // SqlClient uses null, not DBNull or an empty record sequence, for an empty TVP.
            Value = items.Count == 0 ? null : Records(items, metadata, map, cancellationToken)
        };
    }

    private static IEnumerable<SqlDataRecord> Records<T>(IReadOnlyCollection<T> items,
        SqlMetaData[] columns, Action<SqlDataRecord, T> map, CancellationToken cancellationToken)
    {
        var record = new SqlDataRecord(columns);
        foreach (T? item in items)
        {
            cancellationToken.ThrowIfCancellationRequested();
            // Reset nullable values so a prior row cannot leak into the next row.
            for (int i = 0; i < columns.Length; i++)
            {
                record.SetDBNull(i);
            }

            map(record, item);
            yield return record;
        }
    }
}
