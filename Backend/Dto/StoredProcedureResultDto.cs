using System.Text.Json;
using HotChocolate.Types;

namespace HrmsApi.Dto;

public sealed class StoredProcedureResultDto
{
    public int ReturnCode { get; set; }
    public List<StoredProcedureResultSetDto> ResultSets { get; set; } = [];
}

public sealed class StoredProcedureResultSetDto
{
    public List<string> Columns { get; set; } = [];

    // A row is an array in column order, preserving duplicate SQL column names.
    [GraphQLType(typeof(NonNullType<AnyType>))]
    public JsonElement Rows { get; set; } = JsonSerializer.SerializeToElement(Array.Empty<object>());
}
