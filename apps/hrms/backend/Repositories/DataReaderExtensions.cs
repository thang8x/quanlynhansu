using System.Data;
using System.Data.Common;
using System.Linq.Expressions;
using System.Reflection;

namespace HrmsApi.Repositories;

public static class DataReaderExtensions
{
    private static class Properties<T>
    {
        public static readonly PropertyBinding<T>[] Writable = [.. typeof(T)
            .GetProperties(BindingFlags.Public | BindingFlags.Instance)
            .Where(p => p.CanWrite && p.GetIndexParameters().Length == 0)
            .Select(p => new PropertyBinding<T>(p.Name, Nullable.GetUnderlyingType(p.PropertyType) ?? p.PropertyType, Setter(p)))];

        private static Action<T, object> Setter(PropertyInfo property)
        {
            if (typeof(T).IsValueType)
            {
                return (item, value) => property.SetValue(item, value);
            }

            var item = Expression.Parameter(typeof(T), "item");
            var value = Expression.Parameter(typeof(object), "value");
            return Expression.Lambda<Action<T, object>>(
                Expression.Call(item, property.SetMethod!, Expression.Convert(value, property.PropertyType)), item, value).Compile();
        }
    }

    private sealed record PropertyBinding<T>(string Name, Type Type, Action<T, object> Set);
    private readonly record struct ColumnBinding<T>(int Ordinal, PropertyBinding<T> Property);

    // Resolve column ordinals once per result set, not once per property per row.
    private static ColumnBinding<T>[] Bind<T>(IDataRecord reader)
    {
        var columns = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        for (int i = 0; i < reader.FieldCount; i++)
        {
            columns.TryAdd(reader.GetName(i), i);
        }

        var bindings = new List<ColumnBinding<T>>(Properties<T>.Writable.Length);
        foreach (var property in Properties<T>.Writable)
        {
            if (columns.TryGetValue(property.Name, out int ordinal))
            {
                bindings.Add(new(ordinal, property));
            }
        }

        return bindings.ToArray();
    }

    private static T MapRow<T>(IDataRecord reader,
        ColumnBinding<T>[] bindings) where T : new()
    {
        var item = new T();
        foreach (var binding in bindings)
        {
            var value = reader.GetValue(binding.Ordinal);
            if (value == DBNull.Value)
            {
                continue;
            }

            binding.Property.Set(item, binding.Property.Type.IsInstanceOfType(value)
                ? value : Convert.ChangeType(value, binding.Property.Type));
        }
        return item;
    }

    public static List<T> MapToList<T>(this IDataReader reader) where T : new()
    {
        ColumnBinding<T>[] bindings = Bind<T>(reader);
        var list = new List<T>();
        while (reader.Read())
        {
            list.Add(MapRow<T>(reader, bindings));
        }

        return list;
    }

    public static T? MapToSingle<T>(this IDataReader reader) where T : new()
    {
        ColumnBinding<T>[] bindings = Bind<T>(reader);
        return reader.Read() ? MapRow<T>(reader, bindings) : default;
    }

    public static async Task<List<T>> MapToListAsync<T>(this DbDataReader reader, CancellationToken cancellationToken = default) where T : new()
    {
        ColumnBinding<T>[] bindings = Bind<T>(reader);
        var list = new List<T>();
        while (await reader.ReadAsync(cancellationToken))
        {
            list.Add(MapRow<T>(reader, bindings));
        }

        return list;
    }

    public static async Task<T?> MapToSingleAsync<T>(this DbDataReader reader, CancellationToken cancellationToken = default) where T : new()
    {
        ColumnBinding<T>[] bindings = Bind<T>(reader);
        return await reader.ReadAsync(cancellationToken) ? MapRow<T>(reader, bindings) : default;
    }
}
