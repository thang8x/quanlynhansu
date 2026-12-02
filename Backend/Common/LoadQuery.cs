using System.Collections.Concurrent;
using System.Reflection;

namespace HrmsApi.Common;

public class LoadQuery
{
    private static readonly ConcurrentDictionary<string, string> Queries = new(StringComparer.Ordinal);

    public static string SqlLoadQuery(string resourcePath)
    {
        // Embedded SQL is immutable; connections, parameters and results stay request scoped.
        return Queries.GetOrAdd(resourcePath, ReadResource);
    }

    private static string ReadResource(string resourcePath)
    {
        var assembly = Assembly.GetExecutingAssembly();
        using Stream stream = assembly.GetManifestResourceStream(resourcePath) ?? throw new FileNotFoundException($"Resource '{resourcePath}' not found.");
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }
}
