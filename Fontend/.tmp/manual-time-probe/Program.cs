using HotChocolate.Execution;
using Microsoft.Extensions.DependencyInjection;
var services = new ServiceCollection(); services.AddLogging();
services.AddGraphQLServer().AddQueryType<ClockQuery>();
var executor = await services.BuildServiceProvider().GetRequiredService<IRequestExecutorProvider>().GetExecutorAsync();
foreach (var value in new[] { "2026-11-04T08:00:00+07:00", "2026-11-04T08:00:00Z", "2026-11-04T00:00:00+07:00" }) {
    var result = await executor.ExecuteAsync("{ clock(value: \"" + value + "\") }");
    Console.WriteLine(value + " => errors=" + string.Join(";", result.ExpectOperationResult().Errors?.Select(e => e.Message) ?? []));
}
public class ClockQuery { public string Clock(DateTime value) { Console.WriteLine("BOUND=" + value.ToString("O")); return value.ToString("O"); } }
