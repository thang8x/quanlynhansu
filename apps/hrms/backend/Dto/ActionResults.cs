namespace HrmsApi.Dto;

public class ActionResults<T>
{
    public Boolean IsResults { get; set; } = true;
    public String Message { get; set; } = string.Empty;
    // Failed operations may return no data without nulling the GraphQL response.
    public T? Data { get; set; }
}
