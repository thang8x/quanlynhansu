namespace HrmsApi.Common;

/// <summary>A business rejection whose message is a public error code.</summary>
public sealed class BusinessException(string code) : Exception(code);
