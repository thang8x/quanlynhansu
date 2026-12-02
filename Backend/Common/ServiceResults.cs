using HrmsApi.Dto;
namespace HrmsApi.Common;

public static class ServiceResults
{
    public static ActionResults<T> Success<T>(T data) =>
        new() { IsResults = true, Message = string.Empty, Data = data };

    public static ActionResults<T> Failure<T>(string message) =>
        new() { IsResults = false, Message = message, Data = default };
}
