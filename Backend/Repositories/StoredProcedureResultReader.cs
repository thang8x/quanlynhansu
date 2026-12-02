using System.Data.Common;
using System.Text.Json;
using HrmsApi.Dto;

namespace HrmsApi.Repositories;

public static class StoredProcedureResultReader
{
    public static async Task<List<StoredProcedureResultSetDto>> ReadAllAsync(
        DbDataReader reader, CancellationToken cancellationToken = default)
    {
        var results = new List<StoredProcedureResultSetDto>();
        do
        {
            if (reader.FieldCount == 0) continue;

            var columns = Enumerable.Range(0, reader.FieldCount).Select(reader.GetName).ToList();
            var rows = new List<object?[]>();
            while (await reader.ReadAsync(cancellationToken))
            {
                var values = new object[reader.FieldCount];
                reader.GetValues(values);
                rows.Add(values.Select(value => value is DBNull ? null : value).ToArray());
            }

            results.Add(new() { Columns = columns, Rows = JsonSerializer.SerializeToElement(rows) });
        }
        while (await reader.NextResultAsync(cancellationToken));
        return results;
    }
}
