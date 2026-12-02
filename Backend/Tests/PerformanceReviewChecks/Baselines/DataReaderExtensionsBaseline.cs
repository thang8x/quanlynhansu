using System.Data;
using System.Data.Common;
using System.Reflection;

namespace PerformanceReview.Baselines;

public static class DataReaderExtensionsBaseline
{
    private static class Properties<T>
    {
        public static readonly PropertyInfo[] Writable = [.. typeof(T)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance)
            .Where(p => p.CanWrite && p.GetIndexParameters().Length == 0)];
    }

    // Resolve column ordinals once per result set, not once per property per row.
    private static (PropertyInfo Property, int Ordinal, Type Type)[] Bind<T>(IDataRecord reader)
    {
        var columns = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        for (int i = 0; i < reader.FieldCount; i++)
        {
            columns.TryAdd(reader.GetName(i), i);
        }

        return [.. Properties<T>.Writable.Where(p => columns.ContainsKey(p.Name)).Select(p => (p, columns[p.Name], Nullable.GetUnderlyingType(p.PropertyType) ?? p.PropertyType))];
    }

    private static T MapRow<T>(IDataRecord reader,
        (PropertyInfo Property, int Ordinal, Type Type)[] bindings) where T : new()
    {
        var item = new T();
        foreach ((PropertyInfo Property, int Ordinal, Type Type) binding in bindings)
        {
            var value = reader.GetValue(binding.Ordinal);
            if (value == DBNull.Value)
            {
                continue;
            }

            binding.Property.SetValue(item, binding.Type.IsInstanceOfType(value)
                ? value : Convert.ChangeType(value, binding.Type));
        }
        return item;
    }

    public static List<T> MapToList<T>(this IDataReader reader) where T : new()
    {
        (PropertyInfo Property, int Ordinal, Type Type)[] bindings = Bind<T>(reader);
        var list = new List<T>();
        while (reader.Read())
        {
            list.Add(MapRow<T>(reader, bindings));
        }

        return list;
    }

    public static T? MapToSingle<T>(this IDataReader reader) where T : new()
    {
        (PropertyInfo Property, int Ordinal, Type Type)[] bindings = Bind<T>(reader);
        return reader.Read() ? MapRow<T>(reader, bindings) : default;
    }

    public static async Task<List<T>> MapToListAsync<T>(this DbDataReader reader, CancellationToken cancellationToken = default) where T : new()
    {
        (PropertyInfo Property, int Ordinal, Type Type)[] bindings = Bind<T>(reader);
        var list = new List<T>();
        while (await reader.ReadAsync(cancellationToken))
        {
            list.Add(MapRow<T>(reader, bindings));
        }

        return list;
    }

    public static async Task<T?> MapToSingleAsync<T>(this DbDataReader reader) where T : new()
    {
        (PropertyInfo Property, int Ordinal, Type Type)[] bindings = Bind<T>(reader);
        return await reader.ReadAsync() ? MapRow<T>(reader, bindings) : default;
    }
}
