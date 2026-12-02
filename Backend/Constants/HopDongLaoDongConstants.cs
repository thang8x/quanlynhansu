namespace HrmsApi.Constants;

public static class HopDongLaoDongConstants
{
    public const string Draft = "DRAFT";
    public const string Pending = "PENDING";
    public const string Signed = "SIGNED";
    public const string Active = "ACTIVE";
    public const string Expired = "EXP";
    public const string Inactive = "UNACTIVE";

    public const string AllowanceTableType = "dbo.HopDongLaoDongPhuCap";
    public const int AllowanceParametersPerRow = 5;
    public const int AllowanceFixedParameters = 2;
    public const int MaxAllowancesPerBatch = (DatabaseDefaults.MaxParametersPerCommand - AllowanceFixedParameters) / AllowanceParametersPerRow;

    public const string ProbationType = "07001";
    public const string FixedTermType = "07002";
    public const string IndefiniteTermType = "07003";
    public const string CollaboratorType = "07004";

    public const string ProbationSymbol = "HDTV";
    public const string FixedTermSymbol = "HDTH";
    public const string IndefiniteTermSymbol = "HDKTH";
    public const string CollaboratorSymbol = "HDCTV";
    public const long MaxIdSequence = 99999999999L;
    public const string IdSequenceFormat = "D11";

    public const int MaxSequence = 999;
    public const string SequenceFormat = "D3";
    public const string YearFormat = "D4";
    public const string NumberSeparator = " - ";
    public const string YearSeparator = "/";

    public static string? GetSymbol(string? contractType)
    {
        return contractType switch
        {
            ProbationType => ProbationSymbol,
            FixedTermType => FixedTermSymbol,
            IndefiniteTermType => IndefiniteTermSymbol,
            CollaboratorType => CollaboratorSymbol,
            _ => null
        };
    }
}
